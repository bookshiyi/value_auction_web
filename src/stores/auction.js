import { defineStore } from 'pinia'
import { defaultGameConfig } from '@/config/defaultGameConfig'
import {
  DEFAULT_CURRENCY,
  availableBudget as computeAvailableBudget,
  buildParticipantSummaries,
  createId,
  indexById,
  migrateResults,
  normalizeBids,
  resolveItemResult,
  settledBalance as computeSettledBalance,
} from '@/domain/auction'

const STORAGE_KEY = 'auction_store_v1'

// 每个 store 实例只初始化一次：载入缓存 + 注册唯一的持久化订阅。
const hydratedStores = new WeakSet()

function persistState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        items: state.items,
        participants: state.participants,
        settings: state.settings,
        flow: state.flow,
        results: state.results,
      }),
    )
  } catch (error) {
    console.warn('保存本地缓存失败', error)
  }
}

function cloneDefaults() {
  return {
    items: structuredClone(defaultGameConfig.items),
    participants: structuredClone(defaultGameConfig.participants),
    settings: { ...defaultGameConfig.settings },
  }
}

function sanitizeItems(rawItems) {
  if (!Array.isArray(rawItems)) return null
  const seen = new Set()
  const items = []
  for (const item of rawItems) {
    if (
      !item ||
      typeof item.id !== 'string' ||
      !item.id ||
      item.id === '__proto__' ||
      seen.has(item.id)
    ) {
      continue
    }
    seen.add(item.id)
    const startPrice = Number(item.startPrice)
    items.push({
      id: item.id,
      name: String(item.name ?? ''),
      startPrice: Number.isFinite(startPrice) ? startPrice : 0,
    })
  }
  return items
}

function sanitizeParticipants(rawParticipants) {
  if (!Array.isArray(rawParticipants)) return null
  const seen = new Set()
  const participants = []
  for (const participant of rawParticipants) {
    if (
      !participant ||
      typeof participant.id !== 'string' ||
      !participant.id ||
      participant.id === '__proto__' ||
      seen.has(participant.id)
    ) {
      continue
    }
    seen.add(participant.id)
    const spent = Number(participant.spent)
    participants.push({
      id: participant.id,
      name: String(participant.name ?? ''),
      spent: Number.isFinite(spent) ? Math.max(0, spent) : 0,
    })
  }
  return participants
}

function sanitizeSettings(rawSettings) {
  const defaults = defaultGameConfig.settings
  if (!rawSettings || typeof rawSettings !== 'object') return { ...defaults }
  const increment = Number(rawSettings.increment)
  const budget = Number(rawSettings.budget)
  return {
    // 字段缺失时沿用默认值；字段存在但非法时与 setIncrement/setBudget 的钳制一致。
    increment:
      rawSettings.increment === undefined
        ? defaults.increment
        : Number.isFinite(increment) && increment > 0
          ? increment
          : 1,
    budget:
      rawSettings.budget === undefined
        ? defaults.budget
        : Number.isFinite(budget) && budget >= 0
          ? budget
          : 0,
    currency:
      typeof rawSettings.currency === 'string' && rawSettings.currency.trim()
        ? rawSettings.currency
        : DEFAULT_CURRENCY,
  }
}

function sanitizeFlow(rawFlow, itemCount) {
  const index = Number(rawFlow?.currentItemIndex)
  const currentItemIndex = Number.isInteger(index) && index >= 0 && index < itemCount ? index : 0

  return { currentItemIndex, currentBids: normalizeBids(rawFlow?.currentBids) }
}

export const useAuctionStore = defineStore('auction', {
  state: () => ({
    items: [], // { id, name, startPrice }
    participants: [], // { id, name, spent }
    settings: { ...defaultGameConfig.settings },
    flow: {
      currentItemIndex: 0,
      currentBids: {}, // participantId -> 本轮累计出价
    },
    results: {
      // itemId -> { status: 'sold' | 'unsold', bids, winnerId?, amount? }
      byItemId: {},
    },
  }),
  getters: {
    currentItem(state) {
      return state.items[state.flow.currentItemIndex] || null
    },
    participantsById(state) {
      return indexById(state.participants)
    },
    itemResult(state) {
      return (itemId) =>
        Object.hasOwn(state.results.byItemId, itemId) ? state.results.byItemId[itemId] : null
    },
    finances(state) {
      const map = Object.create(null)
      for (const participant of state.participants) {
        const committed = Number(state.flow.currentBids[participant.id]) || 0
        map[participant.id] = {
          settled: computeSettledBalance(state.settings.budget, participant.spent),
          available: computeAvailableBudget(state.settings.budget, participant.spent, committed),
        }
      }
      return map
    },
    availableBudget() {
      return (participantId) => this.finances[participantId]?.available ?? 0
    },
    settledBalance() {
      return (participantId) => this.finances[participantId]?.settled ?? 0
    },
    participantSummaries(state) {
      return buildParticipantSummaries(state.items, state.participants, state.results.byItemId)
    },
  },
  actions: {
    init() {
      if (hydratedStores.has(this)) return
      hydratedStores.add(this)

      const defaults = cloneDefaults()
      let persisted = null
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) persisted = JSON.parse(raw)
      } catch (error) {
        console.warn('读取本地缓存失败，使用默认配置', error)
      }

      if (persisted && typeof persisted === 'object') {
        // 缓存存在但缺少 items/participants 时按空处理，与重构前“缓存优先”一致。
        this.items = sanitizeItems(persisted.items) ?? []
        this.participants = sanitizeParticipants(persisted.participants) ?? []
        this.settings = sanitizeSettings(persisted.settings)
        this.results = migrateResults(persisted.results)
        this.flow = sanitizeFlow(persisted.flow, this.items.length)
      } else {
        this.items = defaults.items
        this.participants = defaults.participants
        this.settings = defaults.settings
      }

      // 立即回写一次，把旧版缓存（三数组结果 / 多余字段）规范化为当前结构。
      persistState(this)
      this.$subscribe((_mutation, state) => persistState(state), { detached: true })
    },

    addItem() {
      this.items.push({ id: createId('item'), name: '', startPrice: 0 })
    },
    removeItem(id) {
      this.items = this.items.filter((item) => item.id !== id)
    },
    addParticipant() {
      this.participants.push({ id: createId('user'), name: '', spent: 0 })
    },
    removeParticipant(id) {
      this.participants = this.participants.filter((participant) => participant.id !== id)
    },

    setIncrement(value) {
      const parsed = Number(value) || 0
      this.settings.increment = parsed > 0 ? parsed : 1
    },
    setBudget(value) {
      const parsed = Number(value) || 0
      this.settings.budget = parsed >= 0 ? parsed : 0
    },
    setCurrency(value) {
      this.settings.currency = value || DEFAULT_CURRENCY
    },

    startAuction() {
      if (!this.items.length || !this.participants.length) return
      this.flow.currentItemIndex = 0
      this.flow.currentBids = {}
      this.results.byItemId = {}
      for (const participant of this.participants) participant.spent = 0
    },
    goToAuction() {
      this.flow.currentBids = {}
    },
    increaseBid(participantId) {
      const increment = Number(this.settings.increment) || 1
      const remaining = this.availableBudget(participantId)
      if (remaining <= 0) return
      const addition = Math.min(increment, remaining)
      const current = Number(this.flow.currentBids[participantId]) || 0
      this.flow.currentBids[participantId] = current + addition
    },

    /**
     * 结算当前拍品并推进到下一件（原子操作，按 itemId 幂等）。
     * @returns {{ status: 'sold'|'unsold'|'no-item'|'already-settled', hasNext: boolean }}
     */
    finishRound() {
      const item = this.currentItem
      if (!item || item.id === '__proto__') return { status: 'no-item', hasNext: false }
      if (Object.hasOwn(this.results.byItemId, item.id)) {
        return {
          status: 'already-settled',
          hasNext: this.flow.currentItemIndex < this.items.length - 1,
        }
      }

      const result = resolveItemResult(item, this.flow.currentBids, this.participantsById)
      this.results.byItemId[item.id] = result
      if (result.status === 'sold') {
        const winner = this.participantsById[result.winnerId]
        if (winner) winner.spent = (winner.spent || 0) + result.amount
      }
      this.flow.currentBids = {}

      const hasNext = this.flow.currentItemIndex < this.items.length - 1
      if (hasNext) this.flow.currentItemIndex += 1
      return { status: result.status, hasNext }
    },
  },
})
