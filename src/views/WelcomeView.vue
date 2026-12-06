<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import { cycleTheme, themeIcon, themeTitle } from '@/composables/theme'
import SettingsModal from '@/components/SettingsModal.vue'

const router = useRouter()
const store = useAuctionStore()
const showSettings = ref(false)
const isFullscreen = ref(false)

let fullscreenListener = null

onMounted(() => {
  isFullscreen.value = Boolean(document.fullscreenElement)
  fullscreenListener = () => {
    isFullscreen.value = Boolean(document.fullscreenElement)
  }
  document.addEventListener('fullscreenchange', fullscreenListener)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', fullscreenListener)
})

const canStart = computed(() => store.items.length > 0 && store.participants.length > 0)

const auctioneerNames = computed(() => {
  if (!store.participants.length) return '暂无竞拍者，请在设置中添加'
  const names = store.participants
    .filter((participant) => participant.name && participant.name.trim())
    .map((participant) => participant.name.trim())
  return names.length ? names.join(' ｜ ') : '暂无有效姓名，请在设置中填写'
})

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleStart() {
  if (!canStart.value) return
  store.startAuction()
  router.push('/items')
}
</script>

<template>
  <div class="welcome">
    <div class="title">价值观拍卖会</div>

    <button
      class="btn btn-secondary btn-icon corner-btn corner-tl"
      :aria-label="themeTitle"
      :title="themeTitle"
      @click="cycleTheme"
    >
      {{ themeIcon }}
    </button>
    <button
      class="btn btn-secondary btn-icon corner-btn corner-tr"
      aria-label="切换全屏"
      :aria-pressed="isFullscreen"
      :title="isFullscreen ? '退出全屏' : '进入全屏'"
      @click="toggleFullscreen"
    >
      ⛶
    </button>
    <button
      class="btn btn-secondary btn-icon corner-btn corner-bl"
      aria-label="设置"
      @click="showSettings = true"
    >
      ⚙️
    </button>
    <button
      class="btn btn-primary btn-lg corner-btn corner-br"
      :disabled="!canStart"
      @click="handleStart"
    >
      开始
    </button>
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>

  <div class="now-playing">竞拍嘉宾</div>
  <div class="now-playing">{{ auctioneerNames }}</div>
</template>

<style scoped>
.now-playing {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
  color: var(--color-text);
}

.welcome {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-background);
}
.title {
  font-size: 12vw;
  font-weight: 800;
  color: var(--color-heading);
  text-align: center;
}
</style>
