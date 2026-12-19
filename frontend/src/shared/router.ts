/**
 * 路由與角色守衛（《系統架構設計》§10.2）。路由 meta 標註最低角色；真正的權限檢查在後端。
 * 各頁面的路由由模組自己的 routes.ts 提供（shared/modules.ts）。
 */

import { ElMessage } from 'element-plus'
import { h } from 'vue'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { useAuthStore } from './auth'
import type { Role } from './labels'
import { homePath, menuItems, moduleDefinitions } from './modules'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    minRole?: Role
    title?: string
  }
}

const publicRoutes = moduleDefinitions.flatMap((definition) => definition.publicRoutes ?? [])
const layoutRoutes = moduleDefinitions.flatMap((definition) => definition.routes ?? [])

// 還沒有任何功能模組時（只合併了前端骨架），首頁顯示一行說明
const welcomeRoute: RouteRecordRaw[] = menuItems.length
  ? []
  : [{ path: 'welcome', component: { render: () => h('p', '尚未合併任何功能模組') } }]

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...publicRoutes,
    {
      path: '/',
      component: () => import('./layout/AppLayout.vue'),
      children: [{ path: '', redirect: homePath }, ...layoutRoutes, ...welcomeRoute],
    },
    { path: '/:pathMatch(.*)*', redirect: homePath },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (to.meta.public) return true
  // 登入頁由 M1 提供；還沒合併時不檢查登入
  if (!router.hasRoute('login')) return true
  // 記憶體裡沒有登入狀態（重新整理頁面、從平台授權頁回來）時，先用 Refresh Token Cookie 恢復
  if (!auth.isLoggedIn && !(await auth.restore())) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.minRole && !auth.hasRole(to.meta.minRole)) {
    ElMessage.warning('你的角色沒有權限查看這個頁面')
    return homePath
  }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title}｜mediagent` : 'mediagent 社團貼文同步'
})

/** API 回傳 401 且換發 Access Token 也失敗：清除登入狀態，帶著目前頁面導回登入 */
export function redirectToLogin(): void {
  const auth = useAuthStore()
  auth.clear()
  const current = router.currentRoute.value
  if (current.name === 'login' || !router.hasRoute('login')) return
  void router.push({ name: 'login', query: { redirect: current.fullPath, expired: '1' } })
}
