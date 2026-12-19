/** F 稽核查詢的頁面（由 shared/modules.ts 自動收集） */

import type { ModuleDefinition } from '@/shared/modules'

export default {
  routes: [
    {
      path: 'audit',
      name: 'audit',
      component: () => import('./AuditPage.vue'),
      meta: { title: '稽核紀錄', minRole: 'admin' },
    },
  ],
  menu: [{ path: '/audit', title: '稽核紀錄', order: 40, minRole: 'admin' }],
} satisfies ModuleDefinition
