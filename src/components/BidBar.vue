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

// 比例交给 CSS 计算，轨道高度只在 CSS 里定义一次。
const barRatio = computed(() => (props.maxBid > 0 ? props.currentBid / props.maxBid : 0))

// 判断是否为最高出价
const isHighest = computed(() => props.currentBid === props.maxBid && props.maxBid > 0)

// 判断是否低于起拍价
const isBelowStartPrice = computed(
  () => props.currentBid > 0 && props.currentBid < props.startPrice,
)
</script>

<template>
  <div class="bar-wrap" :style="{ '--bar-ratio': barRatio }">
    <div
      class="bar"
      :class="{
        highest: isHighest,
        'below-start-price': isBelowStartPrice,
      }"
    ></div>
  </div>
</template>

<style scoped>
.bar-wrap {
  --bar-track-height: 180px;
  position: relative;
  width: 40px;
  height: var(--bar-track-height);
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
  height: calc(var(--bar-track-height) * var(--bar-ratio, 0));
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
