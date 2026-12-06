<script setup>
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import { formatMoney } from '@/utils/money'

const router = useRouter()
const store = useAuctionStore()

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
      <li>每人总额度： {{ formatMoney(store.settings.budget, store.settings.currency) }}</li>
      <li>单次加价幅度： {{ formatMoney(store.settings.increment, store.settings.currency) }}</li>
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
.stage {
  height: 100vh;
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
</style>
