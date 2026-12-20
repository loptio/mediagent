/** M3 貼文編輯的頁面（由 shared/modules.ts 自動收集） */

import type { ModuleDefinition } from '@/shared/modules'

export default {
  routes: [
    {
      path: 'posts',
      name: 'posts',
      component: () => import('./PostListPage.vue'),
      meta: { title: '貼文' },
    },
    {
      path: 'posts/new',
      name: 'post-new',
      component: () => import('./PostEditPage.vue'),
      meta: { title: '新增貼文' },
    },
    {
      path: 'posts/:id(\\d+)',
      name: 'post-edit',
      component: () => import('./PostEditPage.vue'),
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: '編輯貼文' },
    },
  ],
  menu: [{ path: '/posts', title: '貼文', order: 10 }],
} satisfies ModuleDefinition
