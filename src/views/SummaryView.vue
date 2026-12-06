<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import { formatMoney } from '@/utils/money'

const router = useRouter()
const store = useAuctionStore()

const summaries = computed(() => store.participantSummaries)

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <div class="participants-summary">
      <div class="list">
        <div v-for="summary in summaries" :key="summary.id" class="card">
          <div class="header">
            <div class="name">{{ summary.name }}</div>
            <div class="spent">
              总花费 {{ formatMoney(summary.spent, store.settings.currency) }}
            </div>
          </div>

          <div v-if="summary.bidItems.length" class="bid-items">
            <ul>
              <li
                v-for="item in summary.bidItems"
                :key="item.id"
                :class="{ won: item.won, lost: !item.won }"
              >
                <div class="item-info">
                  <span class="item-name">{{ item.name }}</span>
                  <span class="bid-amount">
                    {{ formatMoney(item.bidAmount, store.settings.currency) }}
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <div v-else class="empty">未参与任何竞拍</div>
        </div>
      </div>
    </div>

    <!-- 讨论话题 -->
    <div class="discussion-section">
      <div class="discussion-questions">
        <div class="question-item">
          <span class="question-number">1.</span>
          <span class="question-text">你最满意的拍到了什么？最遗憾错过了什么？</span>
        </div>
        <div class="question-item">
          <span class="question-number">2.</span>
          <span class="question-text">你对自己有什么新的发现？</span>
        </div>
        <div class="question-item">
          <span class="question-number">3.</span>
          <span class="question-text">有哪些让你感到意外的经历？</span>
        </div>
        <div class="question-item">
          <span class="question-number">4.</span>
          <span class="question-text">欢迎分享你的任何感受和想法</span>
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
  padding: 0 20px 10px 20px;
}

.participants-summary {
  margin-bottom: 32px;
}

.list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}

.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 10px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}

.name {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-heading);
}

.spent {
  font-size: 20px;
  color: var(--color-text);
  font-weight: 600;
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

.item-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
}

.bid-amount {
  color: var(--color-text);
  opacity: 0.8;
  font-size: 20px;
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

.discussion-questions {
  max-width: 900px;
  margin: 0 auto;
}

.question-item {
  display: flex;
  align-items: flex-start;
  padding: 12px;
  margin-bottom: 10px;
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
  min-width: 30px;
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
