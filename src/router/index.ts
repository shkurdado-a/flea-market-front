import { createRouter, createWebHistory } from 'vue-router'
import type { RouterHistory } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    /** Only signed-in users; guests are sent to the login page. */
    requiresAuth?: boolean
    /** Only guests; signed-in users are sent home. */
    guestOnly?: boolean
  }
}

export function createAppRouter(
  history: RouterHistory = createWebHistory(import.meta.env.BASE_URL),
) {
  const router = createRouter({
    history,
    routes: [
      {
        path: '/',
        name: 'home',
        component: () => import('@/views/HomeView.vue'),
      },
      {
        path: '/login',
        name: 'login',
        component: () => import('@/views/AuthView.vue'),
        meta: { guestOnly: true },
      },
      {
        path: '/register',
        name: 'register',
        component: () => import('@/views/AuthView.vue'),
        meta: { guestOnly: true },
      },
      {
        path: '/profile',
        name: 'profile',
        component: () => import('@/views/ProfileView.vue'),
        meta: { requiresAuth: true },
      },
    ],
  })

  router.beforeEach(async (to) => {
    const auth = useAuthStore()
    await auth.restoreSession()

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.meta.guestOnly && auth.isAuthenticated) {
      return { name: 'home' }
    }
  })

  return router
}
