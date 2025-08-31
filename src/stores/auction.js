import { defineStore } from 'pinia'
import { defaultGameConfig } from '@/config/defaultGameConfig'

function generateId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}_${Date.now().toString(36)}`
}

export const useAuctionStore = defineStore('auction', {
  state: () => ({
    items: [], // { id, name, startPrice }
    participants: [], // { id, name, avatar, budget, spent, wonItemIds: [] }
    settings: { increment: 10, budget: 1000, currency: '🪙', showPageSpacing: false },
    ui: { showSettings: false },
    flow: {
      currentStep: 'welcome', // 'welcome' | 'itemDisplay' | 'rules' | 'auction' | 'summary' | 'unsold'
      currentItemIndex: 0,
      currentBids: {}, // participantId -> amount
    },
    results: {
      unsoldItemIds: [],
      soldRecords: [], // { itemId, winnerId, amount }
      itemBidRecords: [], // { itemId, bids: { [participantId]: amount } }
    },
  }),
  getters: {
    currentItem(state) {
      return state.items[state.flow.currentItemIndex] || null
    },
    participantsById(state) {
      const map = {}
      for (const p of state.participants) map[p.id] = p
      return map
    },
    remainingBudget(state) {
      return (participantId) => {
        const p = state.participants.find((x) => x.id === participantId)
        if (!p) return 0
        const committed = state.flow.currentBids[participantId] || 0
        const total = Number(state.settings.budget) || 0
        return Math.max(0, total - (p.spent || 0) - committed)
      }
    },
    totalSpentBy(state) {
      return (participantId) => {
        const p = state.participants.find((x) => x.id === participantId)
        return p ? p.spent || 0 : 0
      }
    },
  },
  actions: {
    init() {
      if (typeof window === 'undefined') return
      try {
        const raw = localStorage.getItem('auction_store_v1')
        if (raw) {
          // 如果有本地缓存，使用缓存数据
          const parsed = JSON.parse(raw)
          // 确保showPageSpacing默认为false
          if (parsed.settings) {
            parsed.settings.showPageSpacing = false
          }
          this.$patch(parsed)
        } else {
          // 如果没有本地缓存，使用默认配置（第一次访问）
          this.items = [...defaultGameConfig.items]
          this.participants = [...defaultGameConfig.participants]
          this.settings = { ...defaultGameConfig.settings }
        }
      } catch (_) {
        // 如果解析缓存失败，使用默认配置
        this.items = [...defaultGameConfig.items]
        this.participants = [...defaultGameConfig.participants]
        this.settings = { ...defaultGameConfig.settings }
      }
      // 强制设置showPageSpacing为false
      this.settings.showPageSpacing = false

      this.$subscribe((_, state) => {
        try {
          localStorage.setItem('auction_store_v1', JSON.stringify(state))
        } catch (_) {}
      })
    },
    // Settings
    addItem() {
      this.items.push({ id: generateId('item'), name: '', startPrice: 0 })
    },
    removeItem(id) {
      this.items = this.items.filter((x) => x.id !== id)
    },
    addParticipant() {
      this.participants.push({
        id: generateId('user'),
        name: '',
        budget: 0,
        spent: 0,
        wonItemIds: [],
      })
    },
    removeParticipant(id) {
      this.participants = this.participants.filter((x) => x.id !== id)
    },
    // 拖拽排序方法
    reorderItems(fromIndex, toIndex) {
      const items = [...this.items]
      const [removed] = items.splice(fromIndex, 1)
      items.splice(toIndex, 0, removed)
      this.items = items
    },
    reorderParticipants(fromIndex, toIndex) {
      const participants = [...this.participants]
      const [removed] = participants.splice(fromIndex, 1)
      participants.splice(toIndex, 0, removed)
      this.participants = participants
    },
    setIncrement(value) {
      const v = Number(value) || 0
      this.settings.increment = v > 0 ? v : 1
    },
    setBudget(value) {
      const v = Number(value) || 0
      this.settings.budget = v >= 0 ? v : 0
    },
    setCurrency(value) {
      this.settings.currency = value || '🪙'
    },
    setPageSpacing(value) {
      this.settings.showPageSpacing = !!value
    },
    resetAll() {
      this.$reset()
      this.settings.increment = 10
      this.settings.currency = '🪙'
      this.settings.showPageSpacing = false
    },
    // Flow controls
    startAuction() {
      if (!this.items.length || !this.participants.length) return
      this.flow.currentItemIndex = 0
      this.flow.currentStep = 'itemDisplay'
      this.flow.currentBids = {}
      this.results.unsoldItemIds = []
      this.results.soldRecords = []
      this.results.itemBidRecords = []
      // 重置所有玩家的已花费金额和拍品记录
      for (const p of this.participants) {
        p.spent = 0
        p.wonItemIds = []
      }
    },
    goToRules() {
      this.flow.currentStep = 'rules'
    },
    goToAuction() {
      this.flow.currentStep = 'auction'
      this.flow.currentBids = {}
    },
    increaseBid(participantId) {
      const inc = this.settings.increment || 1
      const remaining = this.remainingBudget(participantId)
      if (remaining <= 0) return
      const add = Math.min(inc, remaining)
      this.flow.currentBids[participantId] = (this.flow.currentBids[participantId] || 0) + add
    },
    finalizeCurrentItem() {
      const item = this.currentItem
      if (!item) return { status: 'no-item' }
      const bids = this.flow.currentBids
      // 记录本轮最终出价快照
      this.results.itemBidRecords.push({ itemId: item.id, bids: { ...bids } })
      let winnerId = null
      let maxBid = 0
      for (const [pid, amount] of Object.entries(bids)) {
        if (amount > maxBid) {
          maxBid = amount
          winnerId = pid
        }
      }
      if (maxBid <= 0 || maxBid < (Number(item.startPrice) || 0)) {
        this.results.unsoldItemIds.push(item.id)
        return { status: 'unsold' }
      }
      const winner = this.participants.find((p) => p.id === winnerId)
      if (!winner) return { status: 'no-winner' }
      winner.spent = (winner.spent || 0) + maxBid
      winner.wonItemIds = winner.wonItemIds || []
      winner.wonItemIds.push(item.id)
      this.results.soldRecords.push({ itemId: item.id, winnerId, amount: maxBid })
      return { status: 'sold', winnerId, amount: maxBid }
    },
    nextItemOrSummary() {
      if (this.flow.currentItemIndex < this.items.length - 1) {
        this.flow.currentItemIndex += 1
        this.flow.currentStep = 'auction'
        this.flow.currentBids = {}
        return 'next-item'
      } else {
        this.flow.currentStep = 'summary'
        return 'summary'
      }
    },
    goToUnsold() {
      this.flow.currentStep = 'unsold'
    },
  },
})
