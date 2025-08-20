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

const items = computed(() => store.items)

const bidsByItem = computed(() => {
  const byItem = {}
  for (const rec of store.results.itemBidRecords || []) {
    const item = store.items.find((i) => i.id === rec.itemId)
    const list = []
    for (const p of store.participants) {
      const amount = Number((rec.bids || {})[p.id] || 0)
      list.push({ participantName: p.name, amount })
    }
    list.sort((a, b) => b.amount - a.amount)
    byItem[rec.itemId] = { name: item?.name || rec.itemId, bids: list }
  }
  return byItem
})

function goBack() {
  router.push('/summary')
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>拍品出价记录</h1>
    <div class="list">
      <div v-for="i in items" :key="i.id" class="card">
        <div class="item-title">{{ i.name }}</div>
        <ul class="records">
          <li v-for="(r, idx) in bidsByItem[i.id]?.bids || []" :key="idx">
            <span class="name">{{ r.participantName }}</span>
            <span class="amount">{{ store.settings.currency }} {{ r.amount }}</span>
          </li>
          <li v-if="!(bidsByItem[i.id]?.bids || []).length" class="empty">无人出价</li>
        </ul>
      </div>
    </div>
    <button class="next" @click="goBack">返回汇总</button>
    <button class="back-home" @click="goHome">返回主页</button>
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
  padding-bottom: 80px;
}
.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 12px;
}
.item-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: 8px;
}
.records {
  list-style: none;
  padding-left: 0;
  display: grid;
  gap: 6px;
}
.records li {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 8px;
  align-items: center;
  color: var(--color-text);
}
.name {
  font-weight: 600;
}
.amount {
  justify-self: end;
}
.empty {
  opacity: 0.7;
}
.next {
  position: absolute;
  right: 24px;
  bottom: 24px;
  padding: 12px 18px;
  border: none;
  border-radius: 999px;
  color: #fff;
  background: hsla(160, 100%, 37%, 1);
  cursor: pointer;
}
.back-home {
  position: absolute;
  left: 24px;
  bottom: 24px;
  padding: 12px 18px;
  border: none;
  border-radius: 999px;
  color: #fff;
  background: #3498db;
  cursor: pointer;
}
</style>
