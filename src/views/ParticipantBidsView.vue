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

const bidsByUser = computed(() => {
  const byUser = {}
  for (const rec of store.results.itemBidRecords || []) {
    const item = store.items.find((i) => i.id === rec.itemId)
    for (const [pid, amount] of Object.entries(rec.bids || {})) {
      if (!byUser[pid]) byUser[pid] = []
      const sold = (store.results.soldRecords || []).find((r) => r.itemId === rec.itemId)
      const isWinner = sold && sold.winnerId === pid
      byUser[pid].push({
        itemName: item?.name || rec.itemId,
        amount: Number(amount) || 0,
        won: !!isWinner,
      })
    }
    // 没出价的也要体现"未出价"
    for (const p of store.participants) {
      if (!rec.bids || rec.bids[p.id] == null) {
        if (!byUser[p.id]) byUser[p.id] = []
        byUser[p.id].push({
          itemName: item?.name || rec.itemId,
          amount: 0,
          won: false,
          noBid: true,
        })
      }
    }
  }
  return byUser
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
    <h1>个人出价记录</h1>
    <div class="list">
      <div v-for="p in store.participants" :key="p.id" class="card">
        <div class="header">
          <div class="name">{{ p.name }}</div>
        </div>
        <ul class="records">
          <li v-for="(r, idx) in bidsByUser[p.id] || []" :key="idx">
            <span class="item">{{ r.itemName }}</span>
            <span v-if="r.noBid" class="meta">未出价</span>
            <span v-else class="meta">最终出价 {{ store.settings.currency }} {{ r.amount }}</span>
            <span class="result" :class="{ won: r.won }">{{ r.won ? '拍下' : '未成交' }}</span>
          </li>
        </ul>
      </div>
    </div>
    <button class="btn btn-primary btn-lg" @click="goBack">返回汇总</button>
    <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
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
  padding-bottom: 120px; /* 增加底部padding，确保按钮不被遮挡 */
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
.records {
  list-style: none;
  padding-left: 0;
  display: grid;
  gap: 6px;
}
.records li {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 8px;
  align-items: center;
  color: var(--color-text);
}
.item {
  font-weight: 600;
}
.meta {
  opacity: 0.9;
}
.result {
  justify-self: end;
}
.result.won {
  color: hsla(160, 100%, 37%, 1);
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
