import { describe, expect, it } from 'vitest'
import {
  availableBudget,
  buildParticipantSummaries,
  migrateResults,
  normalizeBids,
  resolveItemResult,
  settledBalance,
} from './auction'

const participantsById = { p1: { id: 'p1', name: '张三' }, p2: { id: 'p2', name: '李四' } }
const item = { id: 'i1', name: '诚实', startPrice: 100 }

describe('resolveItemResult', () => {
  it('无人出价或低于起拍价时流拍，并保留出价快照', () => {
    expect(resolveItemResult(item, {}, participantsById)).toEqual({ status: 'unsold', bids: {} })
    expect(resolveItemResult(item, { p1: 99 }, participantsById)).toEqual({
      status: 'unsold',
      bids: { p1: 99 },
    })
  })

  it('等于起拍价也算成交', () => {
    expect(resolveItemResult(item, { p1: 100 }, participantsById)).toEqual({
      status: 'sold',
      bids: { p1: 100 },
      winnerId: 'p1',
      amount: 100,
    })
  })

  it('并列最高价时先出价者成交', () => {
    const result = resolveItemResult(item, { p2: 150, p1: 150 }, participantsById)
    expect(result.winnerId).toBe('p2')
    expect(result.amount).toBe(150)
  })

  it('胜者数据缺失时按流拍兜底', () => {
    expect(resolveItemResult(item, { ghost: 200 }, participantsById).status).toBe('unsold')
  })

  it('不会把 __proto__ 出价当成有效胜者', () => {
    const result = resolveItemResult(item, { ['__proto__']: 999 }, Object.create(null))
    expect(result.status).toBe('unsold')
  })

  it('快照是副本，后续修改不影响结果', () => {
    const bids = { p1: 120 }
    const result = resolveItemResult(item, bids, participantsById)
    bids.p1 = 999
    expect(result.bids.p1).toBe(120)
  })
})

describe('预算计算', () => {
  it('已结算余额与可出价余额区分本轮出价', () => {
    expect(settledBalance(1000, 200)).toBe(800)
    expect(availableBudget(1000, 200, 300)).toBe(500)
    expect(availableBudget(1000, 900, 300)).toBe(0)
    expect(availableBudget(1000, 200, 0)).toBe(800)
  })
})

describe('normalizeBids', () => {
  it('只保留大于 0 的有限数字，并丢弃原型键', () => {
    expect(
      normalizeBids({
        p1: '100',
        p2: 'abc',
        p3: -5,
        p4: 0,
        ['__proto__']: 999,
        p5: 12.5,
      }),
    ).toEqual({ p1: 100, p5: 12.5 })
    expect(normalizeBids(null)).toEqual({})
    expect(normalizeBids([1, 2])).toEqual({})
  })
})

describe('buildParticipantSummaries', () => {
  it('只汇总大于 0 的出价，并标记是否成交', () => {
    const results = {
      i1: { status: 'sold', winnerId: 'p1', amount: 120, bids: { p1: 120, p2: 100 } },
      i2: { status: 'unsold', bids: { p1: 50 } },
      i3: { status: 'unsold', bids: {} },
    }
    const summaries = buildParticipantSummaries(
      [
        { id: 'i1', name: '诚实' },
        { id: 'i2', name: '勇敢' },
      ],
      [
        { id: 'p1', name: '张三', spent: 120 },
        { id: 'p2', name: '李四', spent: 0 },
      ],
      results,
    )

    expect(summaries[0].bidItems).toEqual([
      { id: 'i1', name: '诚实', bidAmount: 120, won: true },
      { id: 'i2', name: '勇敢', bidAmount: 50, won: false },
    ])
    expect(summaries[1].bidItems).toEqual([{ id: 'i1', name: '诚实', bidAmount: 100, won: false }])
    expect(summaries[1].spent).toBe(0)
  })

  it('拍品被删除时用 itemId 兜底名称', () => {
    const summaries = buildParticipantSummaries([], [{ id: 'p1', name: '张三', spent: 0 }], {
      gone: { status: 'unsold', bids: { p1: 10 } },
    })
    expect(summaries[0].bidItems[0].name).toBe('gone')
  })
})

describe('migrateResults', () => {
  it('把旧版三数组迁移为 itemId 唯一结果，成交优先于流拍', () => {
    const migrated = migrateResults({
      soldRecords: [{ itemId: 'i1', winnerId: 'p1', amount: 120 }],
      unsoldItemIds: ['i1', 'i2'],
      itemBidRecords: [
        { itemId: 'i1', bids: { p1: 120 } },
        { itemId: 'i2', bids: { p2: 80 } },
        { itemId: 'i3', bids: { p1: 10 } },
      ],
    })

    expect(migrated.byItemId.i1).toEqual({
      status: 'sold',
      winnerId: 'p1',
      amount: 120,
      bids: { p1: 120 },
    })
    expect(migrated.byItemId.i2).toEqual({ status: 'unsold', bids: { p2: 80 } })
    expect(migrated.byItemId.i3.status).toBe('unsold')
  })

  it('已是新结构时做形状校验且幂等', () => {
    const current = {
      byItemId: {
        i1: { status: 'sold', winnerId: 'p1', amount: 100, bids: { p1: 100 } },
        i2: { status: 'unsold', bids: {} },
        bad: { status: 'unknown' },
      },
    }
    const migrated = migrateResults(current)
    expect(migrated.byItemId.i1.status).toBe('sold')
    expect(migrated.byItemId.i2.status).toBe('unsold')
    expect(migrated.byItemId.bad.status).toBe('unsold')
    expect(migrateResults(migrated)).toEqual(migrated)
  })

  it('无效输入返回空结果', () => {
    expect(migrateResults(null)).toEqual({ byItemId: {} })
    expect(migrateResults('nope')).toEqual({ byItemId: {} })
  })

  it('空 byItemId 不遮蔽旧数组，非法 winnerId 按流拍兜底', () => {
    const migrated = migrateResults({
      byItemId: {},
      soldRecords: [{ itemId: 'i1', winnerId: 7, amount: 10 }],
      itemBidRecords: [{ itemId: 'i1', bids: { p1: 10 } }],
    })
    expect(migrated.byItemId.i1.status).toBe('unsold')

    const legacyOnly = migrateResults({
      byItemId: {},
      soldRecords: [{ itemId: 'i1', winnerId: 'p1', amount: 10 }],
    })
    expect(legacyOnly.byItemId.i1).toEqual({
      status: 'sold',
      winnerId: 'p1',
      amount: 10,
      bids: {},
    })
  })

  it('旧缓存中的原型键不会污染 Object.prototype', () => {
    const migrated = migrateResults({
      soldRecords: [{ itemId: '__proto__', winnerId: 'p1', amount: 1 }],
      unsoldItemIds: ['__proto__', 'constructor'],
      itemBidRecords: [{ itemId: '__proto__', bids: {} }],
    })

    expect(Object.prototype.status).toBeUndefined()
    expect(Object.hasOwn(migrated.byItemId, '__proto__')).toBe(false)
    expect(migrated.byItemId.constructor).toEqual({ status: 'unsold', bids: {} })

    const currentShape = migrateResults({
      byItemId: { ['__proto__']: { status: 'sold', winnerId: 'p1', amount: 1, bids: {} } },
    })
    expect(Object.hasOwn(currentShape.byItemId, '__proto__')).toBe(false)
  })
})
