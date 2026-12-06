import { computed, ref } from 'vue'

const THEME_KEY = 'theme-mode'
const THEME_MODES = ['auto', 'light', 'dark']

/** 当前主题模式：'auto' | 'light' | 'dark'（模块级单例，随应用生命周期存在）。 */
const themeMode = ref('auto')

export const themeIcon = computed(() => {
  if (themeMode.value === 'auto') return '🔄'
  return themeMode.value === 'dark' ? '☀️' : '🌙'
})

export const themeTitle = computed(() => {
  if (themeMode.value === 'auto') return '自动模式'
  return themeMode.value === 'dark' ? '切换到浅色模式' : '切换到深色模式'
})

let initialized = false

function applyTheme() {
  const { body } = document
  body.classList.remove('light', 'dark')
  if (themeMode.value === 'light' || themeMode.value === 'dark') {
    body.classList.add(themeMode.value)
  }
}

/** 应用启动时调用一次：读取并应用主题；auto 模式由 CSS 媒体查询跟随系统。 */
export function initTheme() {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  try {
    const saved = localStorage.getItem(THEME_KEY)
    themeMode.value = THEME_MODES.includes(saved) ? saved : 'auto'
  } catch (error) {
    console.warn('读取主题设置失败', error)
  }
  applyTheme()
}

/** 循环切换：auto → dark → light → auto。 */
export function cycleTheme() {
  const next = themeMode.value === 'auto' ? 'dark' : themeMode.value === 'dark' ? 'light' : 'auto'
  themeMode.value = next
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch (error) {
    console.warn('保存主题设置失败', error)
  }
  applyTheme()
}
