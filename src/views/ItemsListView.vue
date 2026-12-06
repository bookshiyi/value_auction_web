<script setup>
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import { formatMoney } from '@/utils/money'

const router = useRouter()
const store = useAuctionStore()

function next() {
  router.push('/rules')
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>拍品总览</h1>
    <div class="grid">
      <div v-for="item in store.items" :key="item.id" class="card">
        <div class="name">{{ item.name }}</div>
        <div class="price">{{ formatMoney(item.startPrice, store.settings.currency) }} 起拍</div>
      </div>
    </div>
    <button class="btn btn-primary btn-lg corner-btn corner-br" @click="next">下一页</button>
    <button class="btn btn-info btn-lg corner-btn corner-bl" @click="goHome">返回主页</button>
  </div>
</template>

<style scoped>
.stage {
  padding: 24px;
  padding-bottom: 120px; /* 增加底部padding，确保按钮不被遮挡 */
}
h1 {
  text-align: center;
  font-size: 5vw;
  color: var(--color-heading);
  margin-bottom: 16px;
}
.grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  padding-bottom: 80px;
}
.card {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.name {
  font-size: 28px;
  font-weight: 700;
  color: var(--color-heading);
}
.price {
  font-size: 26px;
  color: var(--color-text);
}
</style>
