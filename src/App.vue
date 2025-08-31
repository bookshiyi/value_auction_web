<script setup>
import { RouterView } from 'vue-router'
// import PageSpacing from '@/components/PageSpacing.vue'
</script>

<template>
  <div class="app-container">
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
  overflow: hidden; /* 防止整体滚动 */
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
