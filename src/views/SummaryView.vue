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
const recordsByUser = computed(() => {
  const map = {}
  for (const rec of store.results.soldRecords || []) {
    if (!map[rec.winnerId]) map[rec.winnerId] = []
    map[rec.winnerId].push(rec)
  }
  return map
})

function goUnsold() {
  router.push('/unsold')
}

function goParticipantBids() {
  router.push('/participant-bids')
}

function goItemBids() {
  router.push('/item-bids')
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>成交汇总</h1>
    <div class="list">
      <div v-for="p in participants" :key="p.id" class="card">
        <div class="header">
          <div class="name">{{ p.name }}</div>
          <div class="spent">总花费：{{ store.settings.currency }} {{ p.spent || 0 }}</div>
        </div>
        <div class="won" v-if="(recordsByUser[p.id] || []).length">
          <span>拍到：</span>
          <ul>
            <li v-for="rec in recordsByUser[p.id]" :key="rec.itemId">
              {{ store.items.find((i) => i.id === rec.itemId)?.name || rec.itemId }}：{{
                store.settings.currency
              }}
              {{ rec.amount }}
            </li>
          </ul>
        </div>
        <div v-else class="won empty">未拍到任何词条</div>
      </div>
    </div>
    <div class="actions">
      <button class="btn btn-secondary btn-sm" @click="goParticipantBids">查看个人出价记录</button>
      <button class="btn btn-secondary btn-sm" @click="goItemBids">查看拍品出价记录</button>
      <button class="btn btn-primary btn-sm" @click="goUnsold">查看流拍词条</button>
    </div>
    <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 24px;
}
h1 {
  text-align: center;
  font-size: 4vw;
  color: var(--color-heading);
  margin-bottom: 16px;
}
.list {
  flex: 1;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  padding-bottom: 80px;
}
.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 12px;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.name {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-heading);
}
.spent {
  font-size: 14px;
  color: var(--color-text);
}
.won {
  font-size: 14px;
  color: var(--color-text);
  display: flex;
  gap: 8px;
}
.won ul {
  margin: 0;
  padding-left: 18px;
}
.empty {
  color: var(--color-text);
  opacity: 0.7;
}
.actions {
  position: absolute;
  right: 24px;
  bottom: 24px;
  display: flex;
  gap: 12px;
  align-items: center;
}
/* 按钮样式已移至全局按钮样式文件 */

/* 返回主页按钮位置 */
.btn-info.btn-lg {
  position: absolute;
  left: 24px;
  bottom: 24px;
}
</style>
