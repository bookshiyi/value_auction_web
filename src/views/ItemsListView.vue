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
      <div class="card" v-for="i in items" :key="i.id">
        <div class="name">{{ i.name }}</div>
        <div class="price">起拍：{{ i.startPrice }} {{ store.settings.currency }}</div>
      </div>
    </div>
    <button class="btn btn-primary btn-lg" @click="next">下一页</button>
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
  font-size: 22px;
  font-weight: 700;
  color: var(--color-heading);
}
.price {
  font-size: 16px;
  color: var(--color-text);
}
/* 按钮位置样式 */
.btn-lg:nth-child(3) {
  position: absolute;
  right: 24px;
  bottom: 24px;
}

.btn-lg:nth-child(4) {
  position: absolute;
  left: 24px;
  bottom: 24px;
}
</style>
