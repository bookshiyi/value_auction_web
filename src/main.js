import './assets/main.css'
import './assets/button-styles.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuctionStore } from './stores/auction'
import { initTheme } from './composables/theme'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
useAuctionStore(pinia).init()
initTheme()

app.use(router)
app.mount('#app')
