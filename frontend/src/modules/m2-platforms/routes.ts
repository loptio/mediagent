/** M2 平台帳號的頁面（由 shared/modules.ts 自動收集） */

import type { ModuleDefinition } from '@/shared/modules'

export default {
  routes: [
    {
      path: 'platform-accounts',
      name: 'platform-accounts',
      component: () => import('./PlatformAccountsPage.vue'),
      meta: { title: '平台帳號' },
    },
  ],
  menu: [{ path: '/platform-accounts', title: '平台帳號', order: 20 }],
} satisfies ModuleDefinition
