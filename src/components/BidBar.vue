<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentBid: {
    type: Number,
    default: 0,
  },
  maxBid: {
    type: Number,
    default: 0,
  },
  startPrice: {
    type: Number,
    default: 0,
  },
})

// 计算高度条的高度
const barHeight = computed(() => {
  return props.maxBid > 0 ? (props.currentBid / props.maxBid) * 180 + 'px' : '0px'
})

// 判断是否为最高出价
const isHighest = computed(() => {
  return props.currentBid === props.maxBid && props.maxBid > 0
})

// 判断是否低于起拍价
const isBelowStartPrice = computed(() => {
  return props.currentBid > 0 && props.currentBid < props.startPrice
})
</script>

<template>
  <div class="bar-wrap">
    <div
      class="bar"
      :class="{
        highest: isHighest,
        'below-start-price': isBelowStartPrice,
      }"
      :style="{
        height: barHeight,
      }"
    ></div>
  </div>
</template>

<style scoped>
.bar-wrap {
  position: relative;
  width: 40px;
  height: 180px;
  background: var(--color-background-mute);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: visible;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bar {
  width: 100%;
  background: hsla(160, 100%, 37%, 1);
  transition: height 0.3s ease;
}

.bar.highest {
  background: hsla(39, 100%, 50%, 1); /* Orange for highest bid */
}

.bar.below-start-price {
  background: hsla(0, 0%, 60%, 0.6); /* 不明显的灰色，半透明，表示未达到起拍价 */
}
</style>
