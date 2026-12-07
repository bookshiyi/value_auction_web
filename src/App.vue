<script setup>
import { ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'

const route = useRoute()
const store = useAuctionStore()
const container = ref(null)

function scrollToTop() {
  container.value?.scrollTo({ top: 0 })
}

// 换页或推进到下一件拍品时回到顶部，避免上一页/上一轮的滚动位置残留。
watch(() => route.fullPath, scrollToTop)
watch(() => store.flow.currentItemIndex, scrollToTop)
</script>

<template>
  <div ref="container" class="app-container">
    <div class="page-spacing top"></div>
    <div class="content">
      <RouterView />
    </div>
    <div class="page-spacing bottom"></div>
  </div>
</template>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column; /* 垂直排列 */
  overflow-x: hidden;
  overflow-y: auto; /* 内容高于视口时允许滚动，保证底部按钮可达 */
  overscroll-behavior: contain;
}

.page-spacing {
  flex: 0 0 10vh; /* 固定高度，不伸缩 */
  background: transparent;
}

.content {
  flex: 1; /* 占据剩余空间 */
  min-height: 0; /* 允许收缩 */
  display: flex; /* 让内容区域也使用flex布局 */
  flex-direction: column; /* 垂直排列 */
  justify-content: flex-start; /* 内容从顶部开始 */
  align-items: stretch; /* 内容横向拉伸 */
  padding-bottom: 15vh; /* 增加底部padding，确保所有页面的按钮都能显示 */
}
</style>
