# auth-account — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端服务（`apps/server` + `packages/api`）、前端（`apps/web`）、环境配置（`packages/env`）

## 功能模块设计

### 模块 1: better-auth 服务端配置

在 `packages/api`（或新增 `packages/auth`，本期就近放 `packages/api/src/auth.ts`）中初始化 better-auth：
- 使用 `drizzleAdapter`，指向 `@tiny-steps/db` 的 `db` 实例，provider 为 `pg`。
- 启用 `emailAndPassword`。
- 配置 `trustedOrigins` = web 源；`secret` 从环境变量读取。

**涉及层及关键设计:**
- 环境: `packages/env/src/server.ts` 新增 `BETTER_AUTH_SECRET`、`BETTER_AUTH_URL`。
- 后端: 导出 `auth` 实例供 Hono 路由与 context 复用。

### 模块 2: 认证数据表

better-auth 标准表：`user`、`session`、`account`、`verification`。用 better-auth CLI 生成 drizzle schema 到 `packages/db/src/schema/auth.ts`，在 `schema/index.ts` re-export。

**涉及层及关键设计:**
- 数据库: `user`（id/name/email/emailVerified/image/timestamps）、`session`（token/userId/expiresAt/ip/ua）、`account`（密码哈希等）、`verification`。
- migrate 通过 `pnpm db:generate` + `pnpm db:migrate`（或 `db:push`）。

### 模块 3: Hono 挂载认证路由

在 `apps/server/src/index.ts` 挂载 `auth.handler` 到 `/api/auth/*`。CORS 需 `credentials: true` 且 `allowMethods` 含 GET/POST/OPTIONS，`origin` 精确为 `CORS_ORIGIN`。

### 模块 4: tRPC context 与 protectedProcedure

改造 `packages/api/src/context.ts`：从请求 header 用 `auth.api.getSession` 解析 session，返回 `{ session, user }`。
在 `packages/api/src/index.ts` 新增 `protectedProcedure = t.procedure.use(middleware)`，middleware 校验 `ctx.user` 存在，否则 `throw new TRPCError({ code: "UNAUTHORIZED" })`，并把 `user` 收窄为非空传入下游。

### 模块 5: 前端认证客户端与页面

- `apps/web/src/utils/auth.ts`：`createAuthClient`（better-auth/react），baseURL 指向 server。
- tRPC client（`utils/trpc.ts`）的 `httpBatchLink` 增加 `fetch` 配置 `credentials: "include"`。
- `routes/login.tsx`：邮箱密码登录表单（复用 `@tiny-steps/ui` input/button/label），成功后跳转首页。
- `routes/register.tsx`（新增）：注册表单。

### 模块 6: 路由守卫

在 `apps/web/src/root.tsx` 或受保护路由的 loader/布局中检查 session，未登录重定向 `/login`。可用一个 `requireAuth` 布局路由包裹业务页面。

## 接口契约

- better-auth 自带 REST：`POST /api/auth/sign-up/email`、`POST /api/auth/sign-in/email`、`POST /api/auth/sign-out`、`GET /api/auth/get-session`。
- tRPC：本 feature 不新增业务 procedure，仅提供 `protectedProcedure` 基座；可加 `me: protectedProcedure.query()` 返回当前用户，便于前端探测登录态。

## 数据模型

better-auth 标准 `user/session/account/verification` 四表（见模块 2）。业务表的 `userId` 外键将在 feature 2 引用 `user.id`。

## 安全考虑

- 密码由 better-auth 哈希（scrypt）存储，不明文落库。
- 会话 cookie `httpOnly`、`sameSite`，生产启用 `secure`。
- CORS `origin` 精确匹配，`credentials: true`，避免通配。
- `BETTER_AUTH_SECRET` 仅存环境变量。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 认证库 | better-auth vs 自研 vs Lucia | better-auth 与 Better-T-Stack 生态契合，drizzle adapter 开箱即用 |
| auth 代码位置 | `packages/api/src/auth.ts` vs 新 package | 就近放 api 包，避免过度拆分，后续需要再抽 package |
| 会话传递 | cookie vs bearer token | Web 端用 cookie（httpOnly）更安全，tRPC fetch 带 credentials |
