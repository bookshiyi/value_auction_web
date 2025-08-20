<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuctionStore } from '@/stores/auction'
import SettingsModal from '@/components/SettingsModal.vue'

const router = useRouter()
const store = useAuctionStore()
const showSettings = ref(false)
const isFullscreen = ref(false)
const isDark = ref(false)

onMounted(() => {
  store.init()
  // 检测当前主题
  isDark.value = document.documentElement.classList.contains('dark')

  // 检测全屏状态
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })
})

const canStart = computed(() => store.items.length > 0 && store.participants.length > 0)

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function toggleTheme() {
  isDark.value = !isDark.value
  if (isDark.value) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

function handleStart() {
  if (!canStart.value) {
    showSettings.value = true
    return
  }
  store.startAuction()
  router.push('/items')
}
</script>

<template>
  <div class="welcome">
    <div class="title">价值观拍卖会</div>
    <button
      class="theme-toggle"
      @click="toggleTheme"
      :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
    >
      {{ isDark ? '☀️' : '🌙' }}
    </button>
    <button
      class="fullscreen"
      @click="toggleFullscreen"
      :title="isFullscreen ? '退出全屏' : '进入全屏'"
    >
      {{ isFullscreen ? '⛶' : '⛶' }}
    </button>
    <button class="gear" aria-label="设置" @click="showSettings = true">⚙️</button>
    <button class="start" :disabled="!canStart" @click="handleStart">开始</button>
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>
</template>

<style scoped>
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
  font-size: 8vw;
  font-weight: 800;
  color: var(--color-heading);
  text-align: center;
}
.theme-toggle {
  position: absolute;
  left: 24px;
  top: 24px;
  font-size: 24px;
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
}
.fullscreen {
  position: absolute;
  right: 24px;
  top: 24px;
  font-size: 20px;
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
}
.gear {
  position: absolute;
  left: 24px;
  bottom: 24px;
  font-size: 24px;
  background: var(--color-background-soft);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 10px 14px;
  cursor: pointer;
}
.start {
  position: absolute;
  right: 24px;
  bottom: 24px;
  font-size: 20px;
  background: hsla(160, 100%, 37%, 1);
  color: #fff;
  border: none;
  border-radius: 999px;
  padding: 12px 22px;
  cursor: pointer;
}
.start:disabled {
  background: var(--color-border);
  color: var(--color-text);
  cursor: not-allowed;
}
</style>
