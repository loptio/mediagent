/** M1 帳號與安全的頁面（由 shared/modules.ts 自動收集） */

import type { ModuleDefinition } from '@/shared/modules'

export default {
  publicRoutes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('./LoginPage.vue'),
      meta: { public: true, title: '登入' },
    },
  ],
  routes: [
    {
      path: 'users',
      name: 'users',
      component: () => import('./UsersPage.vue'),
      meta: { title: '幹部帳號', minRole: 'admin' },
    },
  ],
  menu: [{ path: '/users', title: '幹部帳號', order: 30, minRole: 'admin' }],
} satisfies ModuleDefinition
