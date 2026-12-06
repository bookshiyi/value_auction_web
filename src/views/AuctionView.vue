<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import { formatMoney } from '@/utils/money'
import { createRoundGuard } from '@/utils/roundGuard'
import BidBar from '@/components/BidBar.vue'
import BidAmount from '@/components/BidAmount.vue'

const router = useRouter()
const store = useAuctionStore()

// 排除仅表示「本轮暂停加价」；已出价仍参与结算（保持重构前语义，见 README）。
const excludedUsers = ref(new Set())

onMounted(() => {
  const item = store.currentItem
  if (!item) {
    router.replace('/items')
    return
  }
  // 已结算的拍品（例如从汇总页后退回来）直接回到汇总页。
  if (store.itemResult(item.id)) router.replace('/summary')
})

const participants = computed(() =>
  store.participants.map((participant) => {
    const excluded = excludedUsers.value.has(participant.id)
    return {
      id: participant.id,
      name: participant.name,
      initials: participant.name?.slice(-2) || '👤',
      bid: Number(store.flow.currentBids[participant.id]) || 0,
      balance: store.settledBalance(participant.id),
      excluded,
      disabled: excluded || store.availableBudget(participant.id) <= 0,
    }
  }),
)

const maxBid = computed(() => Math.max(0, ...Object.values(store.flow.currentBids)))

const startPrice = computed(() => Number(store.currentItem?.startPrice) || 0)

function describeResult(result) {
  if (!result) return '未开始'
  if (result.status === 'unsold') return '流拍'
  const winner = store.participantsById[result.winnerId]
  return `${winner?.name || '未知用户'} ${formatMoney(result.amount, store.settings.currency)}`
}

const progress = computed(() =>
  store.items.map((item, index) => {
    const current = index === store.flow.currentItemIndex
    const completed = index < store.flow.currentItemIndex
    const result = store.itemResult(item.id)
    return {
      id: item.id,
      name: item.name,
      current,
      completed,
      label: completed ? describeResult(result) : '',
    }
  }),
)

// 按住 Enter 会触发键盘自动重复，浏览器会对每次重复派发 click；只放行首次 keydown。
function guardEnterRepeat(event) {
  if (event.repeat) event.preventDefault()
}

function toggleParticipation(participantId) {
  const next = new Set(excludedUsers.value)
  if (next.has(participantId)) next.delete(participantId)
  else next.add(participantId)
  excludedUsers.value = next
}

function increaseBid(participantId) {
  const participant = participants.value.find((entry) => entry.id === participantId)
  if (!participant || participant.disabled) return
  store.increaseBid(participantId)
}

// 结算与推进由 store 原子完成；guard 防止连点/双击把下一件误判为流拍。
const roundGuard = createRoundGuard()

async function endRound(event) {
  // 系统级双击的第二次 click（detail > 1）直接忽略。
  if (event?.detail > 1 || !roundGuard.tryEnter()) return
  try {
    const { status, hasNext } = store.finishRound()
    excludedUsers.value = new Set()
    if (status === 'no-item') {
      await router.replace({ name: 'items' })
      return
    }
    if (status === 'already-settled') {
      await router.replace({ name: 'summary' })
      return
    }
    await router.push(hasNext ? { name: 'auction' } : { name: 'summary' })
  } finally {
    roundGuard.release()
  }
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div v-if="store.currentItem" class="stage">
    <!-- 拍品名称区域 - 在上方居中 -->
    <div class="item-name-section">
      <div class="item-name">{{ store.currentItem.name }}</div>
      <div class="start-price">
        起拍：{{ formatMoney(store.currentItem.startPrice, store.settings.currency) }}
      </div>
    </div>

    <!-- 竞拍者信息区域 - 与进度条底端对齐 -->
    <div class="auction-section">
      <div class="grid">
        <div
          v-for="participant in participants"
          :key="participant.id"
          class="cell"
          :class="{ excluded: participant.excluded }"
        >
          <BidAmount :amount="participant.bid" />
          <BidBar :current-bid="participant.bid" :max-bid="maxBid" :start-price="startPrice" />
          <button
            class="btn btn-primary btn-sm custom-bid-button"
            :aria-label="`为 ${participant.name} 加价`"
            :disabled="participant.disabled"
            @click="increaseBid(participant.id)"
          >
            +{{ formatMoney(store.settings.increment, store.settings.currency) }}
          </button>
          <button
            type="button"
            class="avatar"
            :class="{ excluded: participant.excluded }"
            :aria-pressed="participant.excluded"
            :aria-label="`${participant.name || '竞拍者'} 本轮暂停加价`"
            @click="toggleParticipation(participant.id)"
          >
            <span class="placeholder">
              <span v-if="!participant.excluded">{{ participant.initials }}</span>
              <span v-else class="excluded-icon">🚫</span>
            </span>
          </button>
          <div class="name" :class="{ excluded: participant.excluded }">
            {{ participant.name }}
          </div>
          <div class="remain" :class="{ excluded: participant.excluded }">
            余额 {{ formatMoney(participant.balance, store.settings.currency) }}
          </div>
        </div>
      </div>

      <!-- 拍品进度条 -->
      <div class="items-progress">
        <div v-for="item in progress" :key="item.id" class="progress-item">
          <div class="progress-item-name">{{ item.name }}</div>
          <div class="item-status">
            <span v-if="item.completed">{{ item.label }}</span>
            <span v-else-if="item.current" class="current-text"> 拍卖中 </span>
            <span v-else class="pending-text"> 未开始 </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="bottom-buttons">
      <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
      <button class="btn btn-success btn-lg" @click="endRound" @keydown.enter="guardEnterRepeat">
        结束本轮
      </button>
    </div>
  </div>
</template>

<style scoped>
.stage {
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
  position: relative; /* BidAmount 的定位上下文 */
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

/* BidBar 根节点即 .bar-wrap，这里只补充原来的外边距 */
.cell > .bar-wrap {
  margin-top: 20px;
  margin-bottom: 8px;
}

.cell.excluded {
  opacity: 0.6;
}

.avatar {
  width: 72px;
  height: 72px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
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

.name {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-heading);
}

.remain {
  font-size: 22px;
  color: var(--color-text);
}

/* 自定义出价按钮样式（提高特异性替代 !important） */
.stage .custom-bid-button {
  font-size: 24px;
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
</style>
