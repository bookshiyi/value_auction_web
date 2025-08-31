<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'

const router = useRouter()
const store = useAuctionStore()

onMounted(() => {
  store.init()
  if (!store.currentItem) {
    router.replace('/')
  }
})

function next() {
  router.push('/rules')
}
</script>

<template>
  <div class="stage" v-if="store.currentItem">
    <div class="name">{{ store.currentItem.name }}</div>
    <div class="price">
      起拍价：{{ store.settings.currency }} {{ store.currentItem.startPrice }}
    </div>
    <button class="btn btn-primary btn-lg" @click="next">下一页</button>
  </div>
</template>

<style scoped>
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 120px; /* 增加底部padding，确保按钮不被遮挡 */
}
.name {
  font-size: 9vw;
  font-weight: 800;
  color: var(--color-heading);
  text-align: center;
}
.price {
  margin-top: 16px;
  font-size: 3vw;
  color: var(--color-text);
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
}
</style>
