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

const unsoldItems = computed(() =>
  store.items.filter((i) => store.results.unsoldItemIds.includes(i.id)),
)

function backHome() {
  router.push('/')
}
</script>

<template>
  <div class="stage">
    <h1>流拍词条</h1>
    <div class="list">
      <div v-for="i in unsoldItems" :key="i.id" class="item">
        {{ i.name }}（起拍价 {{ store.settings.currency }} {{ i.startPrice }}）
      </div>
      <div v-if="!unsoldItems.length" class="empty">无流拍词条</div>
    </div>
    <button class="btn btn-primary btn-lg" @click="backHome">返回首页</button>
    <button class="btn btn-info btn-lg" @click="backHome">返回主页</button>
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
  padding-bottom: 80px;
}
.item {
  background: var(--color-background-soft);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 12px;
  color: var(--color-text);
}
.empty {
  color: var(--color-text);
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
