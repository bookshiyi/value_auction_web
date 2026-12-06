import { createRouter, createWebHistory } from 'vue-router'
import WelcomeView from '../views/WelcomeView.vue'
import { useAuctionStore } from '../stores/auction'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'welcome', component: WelcomeView },
    { path: '/items', name: 'items', component: () => import('../views/ItemsListView.vue') },
    { path: '/rules', name: 'rules', component: () => import('../views/RulesView.vue') },
    { path: '/auction', name: 'auction', component: () => import('../views/AuctionView.vue') },
    { path: '/summary', name: 'summary', component: () => import('../views/SummaryView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// 没有拍品时不允许进入流程页（与重构前各视图的 init 后置守卫等价，只保留一处）。
router.beforeEach((to) => {
  if (to.name === 'welcome') return true
  const store = useAuctionStore()
  return store.items.length ? true : { name: 'welcome' }
})

export default router
