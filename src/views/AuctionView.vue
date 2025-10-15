<script setup>
import { onMounted, computed, ref } from 'vue'

// import { onMounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import BidBar from '@/components/BidBar.vue'
import BidAmount from '@/components/BidAmount.vue'

const router = useRouter()
const store = useAuctionStore()

// 添加一个本地的响应式状态来跟踪当前轮次不参与的用户
const excludedUsers = ref(new Set())

onMounted(() => {
  store.init()
  if (!store.currentItem) {
    router.replace('/')
  }
})

const participants = computed(() => store.participants)

// 计算当前最高出价，用于高度条比例计算
const maxBid = computed(() => {
  const bids = Object.values(store.flow.currentBids || {})
  return bids.length > 0 ? Math.max(...bids) : 0
})

// 计算起拍价
const startPrice = computed(() => store.currentItem?.startPrice || 0)

// 切换参与状态
function toggleParticipation(participantId) {
  if (excludedUsers.value.has(participantId)) {
    excludedUsers.value.delete(participantId)
  } else {
    excludedUsers.value.add(participantId)
  }
}

// 检查用户是否被排除
function isExcluded(participantId) {
  return excludedUsers.value.has(participantId)
}

// 修改 inc 方法，被排除的用户不能加价
function inc(pid) {
  if (isExcluded(pid)) return
  store.increaseBid(pid)
}

function endRound() {
  const res = store.finalizeCurrentItem()
  const next = store.nextItemOrSummary()
  excludedUsers.value.clear()
  if (next === 'next-item') {
    router.push('/auction')
  } else {
    router.push('/summary')
  }
}

function goHome() {
  router.push('/')
}
function getItemResult(itemId) {
  const soldRecord = store.results.soldRecords.find((r) => r.itemId === itemId)
  if (soldRecord) {
    // 找到获胜者的信息
    const winner = store.participants.find((p) => p.id === soldRecord.winnerId)
    const winnerName = winner ? winner.name : '未知用户'
    return `${winnerName} ${soldRecord.amount}${store.settings.currency} `
  } else if (store.results.unsoldItemIds.includes(itemId)) {
    return '流拍'
  } else {
    return '未开始'
  }
}

// 计算每个人的实际剩余余额（不包括当前出价）
const getActualBalance = (participantId) => {
  const p = store.participants.find((x) => x.id === participantId)
  if (!p) return 0
  const total = Number(store.settings.budget) || 0
  return Math.max(0, total - (p.spent || 0))
}
</script>

<template>
  <div class="stage" v-if="store.currentItem">
    <!-- 拍品名称区域 - 在上方居中 -->
    <div class="item-name-section">
      <div class="item-name">{{ store.currentItem.name }}</div>
      <div class="start-price">
        起拍：{{ store.currentItem.startPrice }} {{ store.settings.currency }}
      </div>
    </div>

    <!-- 竞拍者信息区域 - 与进度条底端对齐 -->
    <div class="auction-section">
      <div class="grid">
        <!-- <div class="cell" v-for="p in participants" :key="p.id">
          <div class="bar-wrap">
            <BidAmount :amount="store.flow.currentBids[p.id] || 0" />
            <BidBar
              :current-bid="store.flow.currentBids[p.id] || 0"
              :max-bid="maxBid"
              :start-price="startPrice"
            />
          </div>
          <button
            class="btn btn-primary btn-sm custom-bid-button"
            @click="inc(p.id)"
            :disabled="store.remainingBudget(p.id) <= 0"
          >
            +{{ store.settings.increment }} {{ store.settings.currency }}
          </button>
          <div class="avatar">
            <div class="placeholder">{{ p.name?.slice(-2) || '👤' }}</div>
          </div>
          <div class="name">{{ p.name }}</div>
          <div class="remain">余额 {{ getActualBalance(p.id) }} {{ store.settings.currency }}</div>
        </div> -->
        <div
          class="cell"
          v-for="p in participants"
          :key="p.id"
          :class="{ excluded: isExcluded(p.id) }"
        >
          <div class="bar-wrap">
            <BidAmount :amount="store.flow.currentBids[p.id] || 0" />
            <BidBar
              :current-bid="store.flow.currentBids[p.id] || 0"
              :max-bid="maxBid"
              :start-price="startPrice"
            />
          </div>
          <button
            class="btn btn-primary btn-sm custom-bid-button"
            @click="inc(p.id)"
            :disabled="store.remainingBudget(p.id) <= 0 || isExcluded(p.id)"
          >
            +{{ store.settings.increment }} {{ store.settings.currency }}
          </button>
          <div
            class="avatar"
            @click="toggleParticipation(p.id)"
            :class="{ excluded: isExcluded(p.id) }"
          >
            <div class="placeholder">
              <span v-if="!isExcluded(p.id)">{{ p.name?.slice(-2) || '👤' }}</span>
              <span v-else class="excluded-icon">🚫</span>
            </div>
          </div>
          <div class="name" :class="{ excluded: isExcluded(p.id) }">{{ p.name }}</div>
          <div class="remain" :class="{ excluded: isExcluded(p.id) }">
            余额 {{ getActualBalance(p.id) }} {{ store.settings.currency }}
          </div>
        </div>
      </div>

      <!-- 拍品进度条 -->
      <div class="items-progress">
        <div
          v-for="(item, index) in store.items"
          :key="item.id"
          class="progress-item"
          :class="{
            current: index === store.flow.currentItemIndex,
            completed: index < store.flow.currentItemIndex,
            unsold: store.results.unsoldItemIds.includes(item.id),
          }"
        >
          <div class="progress-item-name">{{ item.name }}</div>
          <div class="item-status">
            <span v-if="index < store.flow.currentItemIndex">
              {{ getItemResult(item.id) }}
            </span>
            <span v-else-if="index === store.flow.currentItemIndex" class="current-text">
              拍卖中
            </span>
            <span v-else class="pending-text"> 未开始 </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="bottom-buttons">
      <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
      <button class="btn btn-success btn-lg" @click="endRound">结束本轮</button>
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
  padding-bottom: 120px; /* 增加底部padding，确保按钮不被遮挡 */
}

/* 拍品名称区域 - 在上方居中 */
.item-name-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  gap: 16px;
}

.item-name {
  text-align: center;
  font-size: 7vw;
  font-weight: 800;
  color: var(--color-heading);
  text-shadow:
    0 0 20px rgba(255, 255, 255, 0.3),
    0 0 40px rgba(255, 255, 255, 0.2),
    0 0 60px rgba(255, 255, 255, 0.1);
  animation: glow 3s ease-in-out infinite alternate;
  position: relative;
}

.item-name::before {
  content: '';
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  background: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.1),
    rgba(255, 255, 255, 0.05),
    rgba(255, 255, 255, 0.1)
  );
  border-radius: 20px;
  z-index: -1;
  animation: shimmer 4s ease-in-out infinite;
}

.start-price {
  font-size: 3vw;
  color: var(--color-text);
  opacity: 0.8;
  font-weight: 500;
  text-align: center;
  padding: 8px 16px;
  background: var(--color-background-soft);
  border-radius: 20px;
  border: 1px solid var(--color-border);
  animation: fadeInUp 0.8s ease-out;
}

/* 竞拍者信息区域 - 与进度条底端对齐 */
.auction-section {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 14px;
  padding: 14px;
  align-content: start;
}

.cell {
  display: grid;
  grid-template-rows: auto auto auto auto auto;
  gap: 12px;
  align-items: center;
  justify-items: center;
  padding: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.02);
  backdrop-filter: blur(10px);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.cell:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.bar-wrap {
  /* position: relative; */
  width: 40px;
  height: 180px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-bottom: 8px;
  margin-top: 20px;
}
.cell.excluded {
  opacity: 0.6;
}

.avatar {
  cursor: pointer;
  transition: all 0.2s ease;
}

.avatar:hover {
  transform: scale(1.05);
}

.avatar.excluded .placeholder {
  background: rgba(255, 0, 0, 0.2);
  border-color: #ff4444;
}

.excluded-icon {
  font-size: 28px;
}

.name.excluded,
.remain.excluded {
  opacity: 0.7;
}

/* 动画关键帧 */
@keyframes glow {
  from {
    text-shadow:
      0 0 20px rgba(255, 255, 255, 0.3),
      0 0 40px rgba(255, 255, 255, 0.2),
      0 0 60px rgba(255, 255, 255, 0.1);
  }
  to {
    text-shadow:
      0 0 30px rgba(255, 255, 255, 0.4),
      0 0 50px rgba(255, 255, 255, 0.3),
      0 0 70px rgba(255, 255, 255, 0.2);
  }
}

@keyframes shimmer {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.05);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.avatar {
  width: 72px;
  height: 72px;
}

.avatar img {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 50%;
  border: 2px solid var(--color-border);
}

.avatar .placeholder {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--color-background-mute);
  border: 2px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: var(--color-text);
}

.name {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-heading);
}

.remain {
  font-size: 22px;
  color: var(--color-text);
}

/* 按钮样式已移至全局按钮样式文件 */

/* 自定义出价按钮样式 */
.custom-bid-button {
  font-size: 24px !important;
}

/* 拍品进度条 */
.items-progress {
  display: flex;
  justify-content: space-around;
  padding: 16px 24px;
  background: var(--color-background-soft);
  border-top: 1px solid var(--color-border);
  flex-wrap: wrap;
  gap: 16px;
}

.progress-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 90px;
  max-width: 150px;
  text-align: center;
}

.progress-item-name {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-heading);
  word-break: break-word;
  line-height: 1.2;
}

.item-status {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-heading);
}

.current-text {
  color: hsla(160, 100%, 37%, 1); /* Green for current item */
}

.pending-text {
  color: var(--color-text); /* Gray for pending items */
}

/* 底部按钮 */
.bottom-buttons {
  display: flex;
  justify-content: space-between;
  padding: 24px;
  background: var(--color-background);
  border-top: 1px solid var(--color-border);
}

/* 按钮样式已移至全局按钮样式文件 */
</style>
