<template>
  <!-- <div v-if="store.settings.showPageSpacing" class="page-spacing"> -->
  <div class="page-spacing">
    <div class="spacing-top"></div>
    <div class="spacing-content">
      <slot></slot>
    </div>
    <div class="spacing-bottom"></div>
  </div>
  <!-- <div v-else class="page-spacing">
    <div class="spacing-content">
      <slot></slot>
    </div>
  </div> -->
</template>

<script setup>
import { useAuctionStore } from '@/stores/auction'

const store = useAuctionStore()
</script>

<style scoped>
.page-spacing {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.spacing-top {
  flex: 1;
  min-height: 100px; /* 设置最小高度确保可见 */
  background: transparent;
}

.spacing-content {
  flex: 0 0 auto;
  width: 100%;
}

.spacing-bottom {
  flex: 1;
  min-height: 100px; /* 设置最小高度确保可见 */
  background: transparent;
}
</style>
