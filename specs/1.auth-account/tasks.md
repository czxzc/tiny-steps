# auth-account — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/1.auth-account/

## 任务列表

### 功能 1: 认证后端基座

- [ ] T-001: 配置 better-auth 实例（drizzleAdapter + emailAndPassword + secret），新增 `BETTER_AUTH_SECRET/URL` 到 `packages/env/src/server.ts` ~30min
- [ ] T-002: 用 better-auth CLI 生成 auth schema 到 `packages/db/src/schema/auth.ts` 并 re-export，执行 generate + migrate ~15min
- [ ] T-003: 改造 tRPC context 注入 session/user，新增 `protectedProcedure` 鉴权中间件 ~30min
- [ ] T-004: Hono 挂载 `auth.handler` 到 `/api/auth/*`，调整 CORS 为 credentials + 精确 origin ~15min

### 功能 2: 前端认证与守卫

- [ ] T-005: 前端 auth client + tRPC fetch 带 credentials + 登录页（email/密码）表单校验与提交 ~30min
- [ ] T-006: 注册页表单 + 受保护布局路由守卫（未登录重定向 /login） ~30min

## 依赖关系

- T-003 依赖 T-001、T-002
- T-004 依赖 T-001
- T-005 依赖 T-004
- T-006 依赖 T-005
- 后续所有 feature 的业务 procedure 依赖本 feature 的 T-003（protectedProcedure）

## 风险点

- CORS + cookie 跨域携带需 server/web 同源策略配置正确（credentials + 精确 origin），否则会话不生效。
- better-auth 版本与 drizzle adapter 的表结构需用官方 CLI 生成，避免手写偏差。
