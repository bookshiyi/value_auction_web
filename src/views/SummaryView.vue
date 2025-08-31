<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'

const router = useRouter()
const store = useAuctionStore()

onMounted(() => {
  store.init()
  if (!store.items.length) router.replace('/')
})

const participants = computed(() => store.participants)
const items = computed(() => store.items)

// 获取用户所有出价的词条（包括拍到的和未拍到的）
const allBidItemsByUser = computed(() => {
  const map = {}
  for (const p of store.participants) {
    map[p.id] = []
    for (const rec of store.results.itemBidRecords || []) {
      const bidAmount = rec.bids[p.id] || 0
      if (bidAmount > 0) {
        const item = store.items.find((i) => i.id === rec.itemId)
        const soldRecord = store.results.soldRecords.find((r) => r.itemId === rec.itemId)
        const won = soldRecord && soldRecord.winnerId === p.id

        map[p.id].push({
          id: rec.itemId,
          name: item?.name || rec.itemId,
          bidAmount: bidAmount,
          won: won,
          finalPrice: won ? soldRecord.amount : null,
        })
      }
    }
  }
  return map
})

// 获取词条状态
function getItemStatus(itemId) {
  if (store.results.soldRecords.find((r) => r.itemId === itemId)) return 'sold'
  if (store.results.unsoldItemIds.includes(itemId)) return 'unsold'
  return 'pending'
}

// 获取词条状态文本
function getItemStatusText(itemId) {
  if (store.results.soldRecords.find((r) => r.itemId === itemId)) return '✅ 已成交'
  if (store.results.unsoldItemIds.includes(itemId)) return '💔 流拍'
  return '⏳ 未开始'
}

// 获取词条获胜者信息
function getItemWinner(itemId) {
  const soldRecord = store.results.soldRecords.find((r) => r.itemId === itemId)
  if (soldRecord) {
    const winner = store.participants.find((p) => p.id === soldRecord.winnerId)
    return {
      name: winner?.name || '未知',
      amount: soldRecord.amount,
    }
  }
  return null
}

// 获取词条的所有出价记录
function getAllBidsForItem(itemId) {
  const rec = store.results.itemBidRecords.find((r) => r.itemId === itemId)
  if (!rec) return []

  const bids = []
  for (const [participantId, amount] of Object.entries(rec.bids || {})) {
    if (amount > 0) {
      const participant = store.participants.find((p) => p.id === participantId)
      const soldRecord = store.results.soldRecords.find((r) => r.itemId === itemId)
      const won = soldRecord && soldRecord.winnerId === participantId

      bids.push({
        participantId,
        participantName: participant?.name || '未知',
        amount: amount,
        won: won,
      })
    }
  }

  // 按出价金额排序
  return bids.sort((a, b) => b.amount - a.amount)
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>成交汇总</h1>
    <div class="participants-summary">
      <div class="list">
        <div v-for="p in participants" :key="p.id" class="card">
          <div class="header">
            <div class="name">{{ p.name }}</div>
            <div class="spent">总花费：{{ store.settings.currency }} {{ p.spent || 0 }}</div>
          </div>

          <!-- 所有出价的词条 -->
          <div class="bid-items" v-if="allBidItemsByUser[p.id] && allBidItemsByUser[p.id].length">
            <ul>
              <li
                v-for="item in allBidItemsByUser[p.id]"
                :key="item.id"
                :class="{ won: item.won, lost: !item.won }"
              >
                <div class="item-info">
                  <span class="item-name">{{ item.name }}</span>
                  <span class="bid-amount"
                    >出价：{{ store.settings.currency }} {{ item.bidAmount }}</span
                  >
                </div>
              </li>
            </ul>
          </div>

          <div v-if="!allBidItemsByUser[p.id]?.length" class="empty">未参与任何竞拍</div>
        </div>
      </div>
    </div>

    <!-- 讨论话题 -->
    <div class="discussion-section">
      <div class="discussion-questions">
        <div class="question-item">
          <span class="question-number">1.</span>
          <span class="question-text">你最满意的拍品是哪个？</span>
        </div>
        <div class="question-item">
          <span class="question-number">2.</span>
          <span class="question-text">你最遗憾错过了哪些拍品？</span>
        </div>
        <div class="question-item">
          <span class="question-number">3.</span>
          <span class="question-text">你认为哪些词条的价值被低估或高估了？</span>
        </div>
        <div class="question-item">
          <span class="question-number">4.</span>
          <span class="question-text">有没有哪些是本来你觉得很重要但最终没有拍到的？</span>
        </div>
        <div class="question-item">
          <span class="question-number">5.</span>
          <span class="question-text">拍到的这些价值观，对你来说意味着什么？</span>
        </div>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
    </div>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px;
  padding-bottom: 120px;
}

h1 {
  text-align: center;
  font-size: 4vw;
  color: var(--color-heading);
  margin-bottom: 24px;
}

h2 {
  font-size: 2.5vw;
  color: var(--color-heading);
  margin: 24px 0 16px 0;
  text-align: center;
}

.participants-summary,
.items-summary {
  margin-bottom: 32px;
}

.list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}

.item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}

.name {
  font-size: 24px;
  font-weight: 700;
  color: var(--color-heading);
}

.item-name {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-heading);
}

.spent {
  font-size: 20px;
  color: var(--color-text);
  font-weight: 600;
}

.section-title {
  font-weight: 600;
  color: var(--color-heading);
  display: block;
  margin-bottom: 8px;
}

.bid-items {
  margin-bottom: 16px;
}

.bid-items ul {
  list-style: none;
  padding-left: 0;
  margin: 8px 0;
}

.bid-items li {
  display: flex;
  flex-direction: column;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.bid-items li.won {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.3);
}

.bid-items li.lost {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
}

.item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.result-info {
  display: flex;
  justify-content: flex-end;
}

.result {
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 14px;
}

.result.won {
  color: #10b981;
  background: rgba(16, 185, 129, 0.2);
}

.result.lost {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.2);
}

.item-name {
  font-weight: 600;
  color: var(--color-text);
}

.amount {
  color: var(--color-text);
  opacity: 0.8;
}

.winner-info,
.unsold-info,
.pending-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12px 0;
  padding: 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.winner {
  color: #10b981;
  font-weight: 600;
}

.final-price {
  color: var(--color-text);
  font-weight: 600;
}

.unsold {
  color: #ef4444;
  font-weight: 600;
}

.pending {
  color: #f59e0b;
  font-weight: 600;
}

.start-price {
  color: var(--color-text);
  opacity: 0.8;
}

.all-bids {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.bidder {
  font-weight: 600;
  color: var(--color-text);
}

.bid-items {
  margin-bottom: 16px;
}

.bid-items ul {
  list-style: none;
  padding-left: 0;
  margin: 8px 0;
}

.bid-items li {
  display: flex;
  flex-direction: column;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.bid-items li.won {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.3);
}

.bid-items li.lost {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
}

.item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.result-info {
  display: flex;
  justify-content: flex-end;
}

.result {
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 14px;
}

.result.won {
  color: #10b981;
  background: rgba(16, 185, 129, 0.2);
}

.result.lost {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.2);
}

.bid-amount {
  color: var(--color-text);
  opacity: 0.8;
  font-size: 20px;
}

.won,
.lost,
.no-bid {
  margin-bottom: 16px;
}

.won ul,
.lost ul,
.no-bid ul,
.all-bids ul {
  list-style: none;
  padding-left: 0;
  margin: 8px 0;
}

.won li,
.lost li,
.no-bid li,
.all-bids li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.won li:last-child,
.lost li:last-child,
.no-bid li:last-child,
.all-bids li:last-child {
  border-bottom: none;
}

.empty {
  color: var(--color-text);
  opacity: 0.7;
  text-align: center;
  padding: 20px;
  font-style: italic;
}

.discussion-section {
  margin-bottom: 32px;
}

.discussion-section h2 {
  text-align: center;
  margin-bottom: 24px;
}

.discussion-questions {
  max-width: 900px;
  margin: 0 auto;
}

.question-item {
  display: flex;
  align-items: flex-start;
  padding: 20px;
  margin-bottom: 16px;
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  line-height: 1.6;
}

.question-number {
  font-size: 30px;
  font-weight: 700;
  color: var(--color-primary);
  margin-right: 16px;
  min-width: 40px;
}

.question-text {
  font-size: 26px;
  color: var(--color-text);
  flex: 1;
}

.actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-top: 32px;
}

@media (max-width: 768px) {
  .list {
    grid-template-columns: 1fr;
  }

  .question-item {
    padding: 16px;
    margin-bottom: 12px;
  }

  .question-number {
    font-size: 24px;
    margin-right: 12px;
    min-width: 30px;
  }

  .question-text {
    font-size: 20px;
  }
}
</style>
