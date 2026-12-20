/**
 * 功能模組登錄：每個模組在自己的資料夾放一個 routes.ts，預設匯出 ModuleDefinition。
 * 這裡自動收集所有模組，路由（router.ts）與選單（AppLayout.vue）都由此產生。
 * 模組在各自的分支開發，合併進來就會出現，不需要修改共用檔案。
 */

import type { RouteRecordRaw } from 'vue-router'

import type { Role } from './labels'

export interface MenuItem {
  path: string
  title: string
  /** 選單排序，數字小的在前 */
  order: number
  minRole?: Role
}

export interface ModuleDefinition {
  /** 不需要登入、也不套用版面的頁面（例如登入頁） */
  publicRoutes?: RouteRecordRaw[]
  /** 登入後、放在版面裡的頁面 */
  routes?: RouteRecordRaw[]
  menu?: MenuItem[]
}

const found = import.meta.glob<ModuleDefinition>('../modules/*/routes.ts', { eager: true, import: 'default' })

export const moduleDefinitions: ModuleDefinition[] = Object.values(found)

export const menuItems: MenuItem[] = moduleDefinitions
  .flatMap((definition) => definition.menu ?? [])
  .sort((a, b) => a.order - b.order)

/** 首頁：選單的第一項；還沒有任何模組時為空白頁 */
export const homePath: string = menuItems[0]?.path ?? '/welcome'
