import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { defaultGameConfig } from '@/config/defaultGameConfig'
import { useAuctionStore } from './auction'

const STORAGE_KEY = 'auction_store_v1'

function useStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  vi.stubGlobal('localStorage', {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  })
  return data
}

describe('useAuctionStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function setupStore() {
    setActivePinia(createPinia())
    const store = useAuctionStore()
    store.items = [
      { id: 'i1', name: '诚实', startPrice: 100 },
      { id: 'i2', name: '勇敢', startPrice: 150 },
    ]
    store.participants = [
      { id: 'p1', name: '张三', spent: 0 },
      { id: 'p2', name: '李四', spent: 0 },
    ]
    store.settings = { ...defaultGameConfig.settings, increment: 100 }
    return store
  }

  it('成交后扣款、清空本轮出价并推进', () => {
    const store = setupStore()
    store.increaseBid('p1')
    store.increaseBid('p1')
    const result = store.finishRound()

    expect(result).toEqual({ status: 'sold', hasNext: true })
    expect(store.participantsById.p1.spent).toBe(200)
    expect(store.flow.currentBids).toEqual({})
    expect(store.flow.currentItemIndex).toBe(1)
  })

  it('低于起拍价流拍，不扣款', () => {
    const store = setupStore()
    store.settings.increment = 50
    store.increaseBid('p1') // 50，低于 100 起拍价
    const result = store.finishRound()

    expect(result).toEqual({ status: 'unsold', hasNext: true })
    expect(store.participantsById.p1.spent).toBe(0)
  })

  it('同一拍品重复结算不产生任何副作用', () => {
    const store = setupStore()
    store.increaseBid('p1')
    store.increaseBid('p1')
    store.finishRound()
    const snapshot = JSON.parse(JSON.stringify(store.results))

    store.flow.currentItemIndex = 0
    const duplicate = store.finishRound()

    expect(duplicate).toEqual({ status: 'already-settled', hasNext: true })
    expect(store.results).toEqual(snapshot)
    expect(store.participantsById.p1.spent).toBe(200)
  })

  it('预算上限：加价不超过剩余额度，到顶后不再增加', () => {
    const store = setupStore()
    store.settings.budget = 300
    store.settings.increment = 200

    store.increaseBid('p1')
    store.increaseBid('p1')
    expect(store.flow.currentBids.p1).toBe(300)
    expect(store.availableBudget('p1')).toBe(0)

    store.increaseBid('p1')
    expect(store.flow.currentBids.p1).toBe(300)
  })

  it('余额口径：结算余额不含本轮出价，可用余额扣除本轮出价', () => {
    const store = setupStore()
    store.increaseBid('p1')

    expect(store.settledBalance('p1')).toBe(1000)
    expect(store.availableBudget('p1')).toBe(900)
    store.finishRound()
    expect(store.settledBalance('p1')).toBe(900)
    expect(store.availableBudget('p1')).toBe(900)
  })

  it('最后一轮不前进，返回 hasNext=false；无拍品时返回 no-item', () => {
    const store = setupStore()
    store.flow.currentItemIndex = 1
    expect(store.finishRound()).toEqual({ status: 'unsold', hasNext: false })
    store.items = []
    expect(store.finishRound()).toEqual({ status: 'no-item', hasNext: false })
  })

  it('startAuction 重置结果、花费与进度，但保留设置', () => {
    const store = setupStore()
    store.settings.currency = '💰'
    store.increaseBid('p1')
    store.finishRound()
    store.startAuction()

    expect(store.flow.currentItemIndex).toBe(0)
    expect(store.flow.currentBids).toEqual({})
    expect(store.results.byItemId).toEqual({})
    expect(store.participantsById.p1.spent).toBe(0)
    expect(store.settings.currency).toBe('💰')
  })

  it('并列最高价时先出价者成交（由真实加价顺序驱动）', () => {
    const store = setupStore()
    store.increaseBid('p2') // 先出价：100
    store.increaseBid('p1') // 后出价：100，并列
    const result = store.finishRound()

    expect(result.status).toBe('sold')
    expect(store.results.byItemId.i1.winnerId).toBe('p2')
    expect(store.results.byItemId.i1.amount).toBe(100)
  })

  it('加价在数字基础上累加，不会字符串拼接', () => {
    const store = setupStore()
    store.flow.currentBids = { p1: 100 }
    store.increaseBid('p1')

    expect(store.flow.currentBids.p1).toBe(200)
  })

  it('无缓存时 init 载入默认配置并写回缓存', () => {
    const data = useStorage()
    setActivePinia(createPinia())
    const store = useAuctionStore()
    store.init()

    expect(store.items).toHaveLength(defaultGameConfig.items.length)
    expect(store.participants).toHaveLength(defaultGameConfig.participants.length)
    expect(store.settings).toEqual(defaultGameConfig.settings)
    expect(data.has(STORAGE_KEY)).toBe(true)
  })

  it('缓存缺 items/participants 时按空处理，非法设置按 action 规则钳制', () => {
    useStorage({
      [STORAGE_KEY]: JSON.stringify({
        settings: { increment: 0, budget: -5, currency: '' },
        flow: { currentItemIndex: 99, currentBids: { p1: '100', p2: 'abc' } },
      }),
    })
    setActivePinia(createPinia())
    const store = useAuctionStore()
    store.init()

    expect(store.items).toEqual([])
    expect(store.participants).toEqual([])
    expect(store.settings).toEqual({ increment: 1, budget: 0, currency: '🪙' })
    expect(store.flow.currentItemIndex).toBe(0)
    expect(store.flow.currentBids).toEqual({ p1: 100 })
  })

  it('init 会丢弃重复 id 并把非有限数值归零', () => {
    useStorage({
      // 故意用合法 JSON 数字字面量 1e999：JSON.parse 得到 Infinity
      [STORAGE_KEY]:
        '{"items":[{"id":"i1","name":"a","startPrice":1e999},{"id":"i1","name":"b","startPrice":2}],' +
        '"participants":[{"id":"p1","name":"A","spent":1e999},{"id":"p1","name":"B","spent":5}]}',
    })
    setActivePinia(createPinia())
    const store = useAuctionStore()
    store.init()

    expect(store.items).toEqual([{ id: 'i1', name: 'a', startPrice: 0 }])
    expect(store.participants).toEqual([{ id: 'p1', name: 'A', spent: 0 }])
  })

  it('init 迁移旧缓存并立即回写规范化结构', () => {
    const data = useStorage({
      [STORAGE_KEY]: JSON.stringify({
        items: [{ id: 'item_1', name: '诚实', startPrice: 100 }],
        participants: [
          {
            id: 'user_1',
            name: '张三',
            budget: 0,
            avatar: 'x',
            spent: 120,
            wonItemIds: ['item_1'],
          },
        ],
        settings: { increment: 10, budget: 1000, currency: '🪙', showPageSpacing: true },
        flow: { currentStep: 'summary', currentItemIndex: 0, currentBids: {} },
        results: {
          soldRecords: [{ itemId: 'item_1', winnerId: 'user_1', amount: 120 }],
          unsoldItemIds: ['item_2'],
          itemBidRecords: [{ itemId: 'item_1', bids: { user_1: 120 } }],
        },
      }),
    })
    setActivePinia(createPinia())
    const store = useAuctionStore()
    store.init()

    expect(store.results.byItemId.item_1.status).toBe('sold')
    expect(store.results.byItemId.item_2.status).toBe('unsold')

    const persisted = JSON.parse(data.get(STORAGE_KEY))
    expect(persisted.results.byItemId).toBeDefined()
    expect(persisted.results.soldRecords).toBeUndefined()
    expect(persisted.flow.currentStep).toBeUndefined()
    expect(persisted.participants[0].budget).toBeUndefined()
    expect(persisted.participants[0].avatar).toBeUndefined()
  })

  it('原型链上的键不会被当作已结算拍品或有效竞拍者', () => {
    const store = setupStore()
    expect(store.itemResult('constructor')).toBeNull()

    store.items[0] = { id: 'constructor', name: '原型', startPrice: 100 }
    store.flow.currentBids = { ['__proto__']: 999 }
    const result = store.finishRound()

    expect(result.status).toBe('unsold')
    expect(Object.hasOwn(store.results.byItemId, 'constructor')).toBe(true)
    expect(Object.prototype.spent).toBeUndefined()
  })
})
