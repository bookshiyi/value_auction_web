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
const themeMode = ref('auto') // 'auto', 'light', 'dark'

onMounted(() => {
  store.init()

  // 从 localStorage 读取保存的主题设置
  const savedTheme = localStorage.getItem('theme-mode')
  if (savedTheme) {
    themeMode.value = savedTheme
    applyTheme(savedTheme)
  } else {
    // 如果没有保存的设置，检测系统主题
    themeMode.value = 'auto'
    applySystemTheme()
  }

  // 检测全屏状态
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (themeMode.value === 'auto') {
      applySystemTheme()
    }
  })
})

const canStart = computed(() => store.items.length > 0 && store.participants.length > 0)

// 从竞拍者列表中获取所有用户名并用 ｜ 连接
const auctioneerNames = computed(() => {
  if (store.participants.length === 0) {
    return '暂无竞拍者，请在设置中添加'
  }
  return store.participants
    .filter((p) => p.name && p.name.trim()) // 过滤掉空名字
    .map((p) => p.name.trim())
    .join(' ｜ ')
})

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function applySystemTheme() {
  const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  isDark.value = isSystemDark

  // 移除手动主题类，让系统主题生效
  document.body.classList.remove('light', 'dark')
}

function applyTheme(mode) {
  themeMode.value = mode
  localStorage.setItem('theme-mode', mode)

  // 移除所有主题类
  document.body.classList.remove('light', 'dark')

  if (mode === 'auto') {
    applySystemTheme()
  } else if (mode === 'dark') {
    isDark.value = true
    document.body.classList.add('dark')
  } else {
    isDark.value = false
    document.body.classList.add('light')
  }
}

function toggleTheme() {
  if (themeMode.value === 'auto') {
    applyTheme('dark')
  } else if (themeMode.value === 'dark') {
    applyTheme('light')
  } else {
    applyTheme('auto')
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
      class="btn btn-secondary btn-icon"
      @click="toggleTheme"
      :title="
        themeMode === 'auto'
          ? '自动模式'
          : themeMode === 'dark'
            ? '切换到浅色模式'
            : '切换到深色模式'
      "
    >
      {{ themeMode === 'auto' ? '🔄' : themeMode === 'dark' ? '☀️' : '🌙' }}
    </button>
    <button
      class="btn btn-secondary btn-icon"
      @click="toggleFullscreen"
      :title="isFullscreen ? '退出全屏' : '进入全屏'"
    >
      {{ isFullscreen ? '⛶' : '⛶' }}
    </button>
    <button class="btn btn-secondary btn-icon" aria-label="设置" @click="showSettings = true">
      ⚙️
    </button>
    <button class="btn btn-primary btn-lg" :disabled="!canStart" @click="handleStart">开始</button>
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>

  <div class="now-playing">竞拍嘉宾</div>
  <div class="now-playing">{{ auctioneerNames }}</div>
  <!-- <div class="now-playing">🎵 Lullaby - Enzalla ｜ 🕙 21:30开始</div> -->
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
/* 按钮位置样式 */
.btn-icon {
  position: absolute;
}

.btn-icon:nth-child(2) {
  left: 24px;
  top: 24px;
}

.btn-icon:nth-child(3) {
  right: 24px;
  top: 24px;
}

.btn-icon:nth-child(4) {
  left: 24px;
  bottom: 24px;
}

.btn-lg {
  position: absolute;
  right: 24px;
  bottom: 24px;
}
</style>
