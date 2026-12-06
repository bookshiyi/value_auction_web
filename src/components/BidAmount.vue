<script setup>
// 竞拍台上方的纯数字气泡（与旧版一致，不显示货币单位）。
defineProps({
  amount: {
    type: Number,
    default: 0,
  },
})
</script>

<template>
  <div class="bid">{{ amount }}</div>
</template>

<style scoped>
.bid {
  position: absolute;
  top: -35px;
  font-size: 30px;
  font-weight: 600;
  color: var(--color-text);
  background: var(--color-background);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
