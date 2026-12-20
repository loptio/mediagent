# MediAgent

[![CI](https://github.com/loptio/mediagent/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/loptio/mediagent/actions/workflows/ci.yml)
![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Vue 3](https://img.shields.io/badge/Vue%203-4FC08D?logo=vuedotjs&logoColor=white)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)

> 社團多平台貼文同步發佈服務 · Multi-platform Post Sync & Scheduling Service for Student Clubs

高師大《網際服務軟體工程（Web Service Software Engineering）》**Group 01（G01）期末專題正式 Repository**。
讓學生社團幹部在同一個介面撰寫一次貼文，即可立即或依排程同步發佈到 **Threads、Instagram、Discord**，並集中追蹤每個平台的發佈結果、變更歷程與不可竄改稽核紀錄。

### 線上服務與文件
- **正式環境（Production）**：<https://mediagent-lab.onrender.com>
- **互動式 API 文件（Swagger UI）**：<https://mediagent-lab.onrender.com/docs>
- **OpenAPI 3.1 規格**：<https://mediagent-lab.onrender.com/openapi.json>
- **健康檢查（Health Check）**：<https://mediagent-lab.onrender.com/health>

---

## Project Info & Team（Group 01）

| 項目 | 內容 |
|---|---|
| Project Title | **MediAgent** |
| Group Number | **G01** |
| Course | 網際服務軟體工程（Web Service Software Engineering） |
| Repository | <https://github.com/loptio/mediagent> |
| Cloud Stack | Render Blueprint（Docker 同源部署）＋ Neon PostgreSQL 17 ＋ Neon Object Storage（S3）＋ cron-job.org |

### 團隊成員與模組分工（7 人 × 7 模組垂直切片）

| 姓名 | GitHub | 負責模組 | 主要負責內容 | 對應 PR |
|---|---|---|---|---|
| 陳亭妤 | `@tytinachen` | **D** | 共用核心、PostgreSQL 17 / Alembic Migration、測試基礎設施、Dockerfile 與 CI | #9 |
| 詹皓宇 | `@zhanallen` | **F** | Vue 3 前端骨架、API Client、角色路由守衛、稽核紀錄查詢與 Playwright E2E | #17, #18 |
| 蘇文伶 | `@wenling0112` | **M1** | 帳號與安全（登入／登出／全裝置登出、RBAC、失敗鎖定、IP 限流）、系統架構與 ERD | #16 |
| 趙徊智 | `@loptio` | **M2** | 平台帳號與串接（Discord Webhook、Threads OAuth、Instagram 統一登入、三平台真實 Adapter）、雲端部署維運 | #15 |
| 傅資涵 | `@tzuhan099` | **M3** | 貼文編輯、草稿 CRUD／軟刪除／複製、JPEG／EXIF 轉正、Instagram 比例裁切與預覽、需求與 API 文件 | #14 |
| 陳冠斌 | `@9teencm` | **M4** | 目標平台帳號設定、台灣時間 5 分鐘排程／取消排程、發佈結果與變更歷程查詢 | #19 |
| 陳薏安 | `@BlytheYian` | **M5** | 三步防重複發佈引擎、立即發佈、背景排程執行、部分失敗重試與逾時恢復 | #20 |

---

## Problem Statement

學生社團通常同時經營 Threads、Instagram、Discord 等多個平台帳號。同一則公告往往需由幹部逐一登入各平台重複複製貼上，不但耗時，也容易漏發、文字版本不一致或錯過預定宣傳時間；換屆交接頻繁時，共用平台帳密更有資安風險且難以追查操作紀錄。

**MediAgent** 讓經管理員授權的幹部在同一個服務內撰稿、附圖預覽，即可立即或依排程同步發佈至三平台，並以不可竄改的發佈歷程與稽核紀錄確保交接透明。

## Target Users

系統僅開放給管理員授權的社團幹部，不開放外部自行註冊。

| 角色 | 通常是 | 權限範圍 |
|---|---|---|
| **管理員（Admin）** | 社長、公關長 | 管理平台帳號、建立／停用／解鎖幹部帳號、查詢稽核紀錄，並擁有發佈者所有權限 |
| **發佈者（Publisher）** | 公關、文書 | 撰寫貼文、設定目標與排程、立即發佈、針對失敗平台重試 |
| **撰稿者（Writer）** | 新進幹部、美宣 | 撰寫與管理自己的草稿，無法碰觸他人貼文、排程或執行發佈 |

---

## 核心功能與工程亮點

- **需求與規格驅動**：28 項功能需求（FR-01～FR-28）、46 條業務規則（BR-01～BR-46）、12 項非功能需求（NFR-01～NFR-12），對應 30 份 Gherkin 規格檔（452 個驗收情境）。
- **帳號與多層資安防護（M1）**：Argon2 密碼雜湊、短期 Access JWT ＋ HttpOnly 同源 Refresh Cookie、全裝置登出、連續失敗 5 次鎖定 15 分鐘、單 IP 限流（429）；平台憑證以 Fernet 對稱加密儲存並支援多金鑰輪替，日誌與錯誤回應強制脫敏。
- **三平台真實串接（M2，已於正式環境實測通過）**：
  - **Discord**：Webhook 官方網域白名單、停用重新導向（防 SSRF）、`?wait=true` 取回真實訊息永久連結。
  - **Threads**：Meta OAuth 2.0 授權（60 天效期、支援過期前重新連結）與兩段式容器發佈。
  - **Instagram**：Meta Business 統一登入（非過期系統權杖、強制單一專業帳號），搭配自動轉 JPEG、EXIF 轉正、MPO 重編碼與 4:5～1.91:1 自動中心裁切。
- **三步防重複發佈引擎（M4 / M5）**：每個平台拆成 `begin`（建立平台 container，`request_ref` 立即寫入資料庫）→ `check`（只查詢、可重試，`READY` 才往下；建立加等待單筆總時限 3 分鐘）→ `finalize`（正式發佈並寫回貼文連結）；開始之前先認領：排程掃描以 `SELECT ... FOR UPDATE SKIP LOCKED` 跳過別人鎖住的貼文，每筆紀錄再以 270 秒租約避免兩個執行者同時處理。部分平台失敗時標記 `PARTIALLY_FAILED`，重試只補發失敗目標、逾時恢復一律先向平台查詢結果，避免重複發文。
- **不可竄改稽核與資料模型（D / F）**：PostgreSQL 17 共 14 張資料表，其中 5 張稽核／歷程／事件表以資料庫 Trigger 強制 Append-Only（禁止 `UPDATE`／`DELETE`），並以 `global_event_seq` 支援跨表穩定分頁查詢。
- **品質與五階段 CI**：後端 Pytest **859 passed**（BDD 447 passed / 4 已知規格衝突 xfailed / 1 非同步 skipped）、前端 Vitest **31 passed**、Playwright E2E **4 項瀏覽器實測**覆蓋三大情境；GitHub Actions 涵蓋 `Lint`、`Tests`、`Frontend`、`Docker build`、`E2E`。

### MVP Scope（依 [requirements.md](docs/requirements.md) 第 8 節）
1. 支援 Threads、Instagram、Discord，以 Adapter 抽象層保留擴充性
2. 文字貼文可附一張 JPEG；Instagram 必附圖，比例不符自動從中間裁切
3. 發佈前可即時預覽各平台畫面與字數限制
4. 帳號由管理員建立與管控，不開放自行註冊
5. Threads／Instagram 採平台 OAuth 授權，Discord 採 Webhook；授權到期可重新連結
6. 立即發佈、台灣時間 5 分鐘排程、單目標失敗重試皆於背景執行並具備逾時恢復
7. 完整留存稽核紀錄、登入安全事件、平台授權事件與發佈紀錄變更歷程

### Extension Features（Out of Scope，需求第 9 節）
多張圖片與影片上傳、各平台客製文案、貼文送審流程、OAuth 權杖自動刷新、管理員雙重驗證（2FA）、AI 文案改寫與留言回覆、Bluesky 等更多平台、發佈成效統計。

---

## 技術棧

| 層級 | 技術選型 |
|---|---|
| 後端 | Python 3.12、FastAPI、SQLAlchemy 2、Alembic、PostgreSQL 17 |
| 前端 | Vue 3、Vite、TypeScript、Element Plus、TanStack Query（透過 `pnpm gen:api` 與 OpenAPI 契約同步型別） |
| 測試 | pytest、pytest-bdd、Vitest、Vue Test Utils、Playwright E2E |
| 部署與維運 | 多階段單一容器同源 Docker、Render Blueprint（`render.yaml`）、Neon PostgreSQL 17 & Object Storage（S3）、GitHub Actions、`cron-job.org` |

---

## 本機啟動

需要 Docker Desktop。

```bash
docker compose up --build -d
docker compose exec api python -m seeds.seed_dev
```

第二個指令會建立管理員、發佈者、撰稿者三個開發用帳號並印出密碼。接著開啟 <http://localhost:8000/> 以 `admin@club.test` 登入；API 文件位於 <http://localhost:8000/docs>。

若要在本機實測連結外部平台，將 `.env.example` 複製為 `.env` 並填入 `CREDENTIAL_ENCRYPTION_KEYS`（產生方式見檔案註解）後重啟：

| 平台 | 本機連結方式 |
|---|---|
| Discord | 在「平台帳號」頁貼上頻道的 Webhook 網址 |
| Threads | `.env` 填入 `THREADS_APP_ID`、`THREADS_APP_SECRET`、`OAUTH_REDIRECT_BASE_URL=https://localhost:8443`，以 `docker compose --profile oauth up -d` 啟動本機 HTTPS 代理後於頁面連結 |
| Instagram | Meta 不接受 localhost 回呼網址，需於正式環境連結；本機請使用 `PLATFORM_MODE=mock` 模擬 |

---

## 自動化測試

**後端單元、整合與 BDD 驗收測試**（需啟動資料庫 `docker compose up -d db`，測試使用 MockAdapter 不會連到真實平台）：

```bash
python -m pip install -r requirements-dev.txt
python -m pytest -q
```

**前端型別檢查、單元測試與建置**（Node 24 + pnpm）：

```bash
cd frontend && corepack enable && pnpm install && pnpm typecheck && pnpm test && pnpm build
```

開發時可執行 `pnpm dev`（<http://localhost:5173/>）；後端 API 異動後以 `pnpm gen:api` 重新產出 `schema.d.ts`。

**Playwright E2E 端對端測試**（啟動獨立 mock 模式 Docker Compose 環境，完整驗證三大情境）：

```bash
cd e2e && corepack enable && pnpm install && pnpm exec playwright install chromium
pnpm stack:up && pnpm test
```

---

## 部署與維運

採用 Render Blueprint（[`render.yaml`](render.yaml)）＋ Neon PostgreSQL 17 ＋ Neon Object Storage 公開 S3 貯體，並透過 `cron-job.org`（每 5 分鐘呼叫 `/api/v1/internal/publish-due`、每 10 分鐘呼叫 `/api/v1/internal/publish-recovery`）與 GitHub Actions（`.github/workflows/scheduled-publish.yml` 每小時備援）維持服務清醒與排程準時。完整步驟與維運手冊見 [docs/deploy.md](docs/deploy.md)。

---

## 專案結構

```text
app/          後端：core 共用核心、m1_accounts～m5_publishing 五個垂直模組、f_audit 稽核查詢
frontend/     Vue 3 單頁應用，打包進後端映像檔同源部署
alembic/      PostgreSQL 資料庫 migration（含 5 張 Append-Only 觸發器）
seeds/        開發用種子資料與正式環境建立第一位管理員腳本
tests/        unit、api、bdd（對應 30 份 Gherkin 規格）
e2e/          Playwright 端對端測試（三大核心情境）
spec/         DBML 資料模型（erm.dbml）與 30 份 BDD 行為規格（Gherkin）
docs/         需求、架構、資料模型、API、部署與協作規範文件
```

## 設計與工程文件

| 文件 | 內容 |
|---|---|
| [docs/requirements.md](docs/requirements.md) | 需求規格：角色、使用情境、FR、BR、NFR、MVP 範圍 |
| [docs/architecture.md](docs/architecture.md) | 系統架構：模組分工、發佈引擎、平台串接、安全、測試 |
| [docs/data-model.md](docs/data-model.md) | 資料模型：14 張資料表欄位、交易邊界與併發鎖定 |
| [docs/api-design.md](docs/api-design.md) | API 設計：35 條 RESTful 端點與統一錯誤碼格式 |
| [docs/foundation-plan.md](docs/foundation-plan.md) | 核心架構與設計決策紀錄（D-01～D-13） |
| [docs/spec-issues.md](docs/spec-issues.md) | 規格衝突分析與決議紀錄 |
| [docs/deploy.md](docs/deploy.md) | Render + Neon 正式環境部署與維運手冊 |
| [docs/team-rules.md](docs/team-rules.md) | 團隊 Git Flow 與協作規範 |
| [docs/issue-workflow.md](docs/issue-workflow.md) | Issue 拆分與驗收規範 |
