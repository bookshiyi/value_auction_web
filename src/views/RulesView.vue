<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'

const router = useRouter()
const store = useAuctionStore()

onMounted(() => {
  store.init()
  if (!store.items.length) {
    router.replace('/')
  }
})

function next() {
  store.goToAuction()
  router.push('/auction')
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>竞拍规则</h1>
    <ul>
      <li>竞拍人数：{{ store.participants.length }}</li>
      <li>每人总额度： {{ store.settings.budget }} {{ store.settings.currency }}</li>
      <li>单次加价幅度： {{ store.settings.increment }} {{ store.settings.currency }}</li>
      <li>竞拍者告知主持人出价金额</li>
      <li>只有单轮出价最高的人需要支付费用</li>
      <li>低于起拍价视为流拍</li>
      <li>预算实时限制：每位竞拍者出价不可超过其剩余额度</li>
    </ul>
    <div class="bottom-buttons">
      <button class="btn btn-info btn-lg" @click="goHome">返回主页</button>
      <button class="btn btn-primary btn-lg" @click="next">进入竞拍</button>
    </div>
  </div>
</template>

<style scoped>
.bottom-buttons {
  display: flex;
  justify-content: space-between;
  padding: 24px;
  background: var(--color-background);
  border-top: 1px solid var(--color-border);
}
.stage {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 8vw;
  gap: 18px;
}
h1 {
  font-size: 5vw;
  color: var(--color-heading);
}
ul {
  font-size: 3vw;
  color: var(--color-text);
  line-height: 1.8;
  font-weight: 500;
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
