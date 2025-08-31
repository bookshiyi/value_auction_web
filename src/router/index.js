import { createRouter, createWebHistory } from 'vue-router'
import WelcomeView from '../views/WelcomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'welcome',
      component: WelcomeView,
    },
    { path: '/items', name: 'items', component: () => import('../views/ItemsListView.vue') },
    { path: '/rules', name: 'rules', component: () => import('../views/RulesView.vue') },
    { path: '/auction', name: 'auction', component: () => import('../views/AuctionView.vue') },
    { path: '/summary', name: 'summary', component: () => import('../views/SummaryView.vue') },
    { path: '/unsold', name: 'unsold', component: () => import('../views/UnsoldView.vue') },
    {
      path: '/participant-bids',
      name: 'participantBids',
      component: () => import('../views/ParticipantBidsView.vue'),
    },
    { path: '/item-bids', name: 'itemBids', component: () => import('../views/ItemBidsView.vue') },
    {
      path: '/discussion',
      name: 'discussion',
      component: () => import('../views/DiscussionView.vue'),
    },
  ],
})

export default router
