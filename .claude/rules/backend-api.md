---
description: 后端与 API 规范——Hono + tRPC v11
globs: apps/server/**, packages/api/**
---

# 后端 / API

## 架构分层

- **`apps/server`**：运行时入口（Hono + `@hono/node-server`），在 `src/index.ts` 挂载 tRPC handler（`@hono/trpc-server`）。轻量，只负责 HTTP 层与中间件。
- **`packages/api`**：tRPC 定义所在，前后端共享类型的**唯一来源**。
  - `index.ts`：`initTRPC` 初始化，导出 `router`、`publicProcedure`、`t`。
  - `context.ts`：`createContext` 构造请求上下文（含 `auth`、`session`）。
  - `routers/`：按领域拆分的 procedure（宝宝档案、成长记录、时间线、成长指标、疫苗等）。

## Procedure 约定

- 新增业务接口在 `packages/api/src/routers/` 下按领域建 router，再聚合到 `routers/index.ts`。
- **input 必须用 zod 校验**；output 依赖类型推断，前端自动获得类型。
- 区分 `publicProcedure` 与（接入认证后的）受保护 procedure；涉及宝宝数据的接口必须校验用户对该记录的所有权（见 @rules/security.md）。
- 数据访问通过 `@tiny-steps/db` 提供的 client / query，不在 router 内直接拼 SQL。

## 错误处理

- 用 tRPC 的 `TRPCError`（如 `UNAUTHORIZED`、`NOT_FOUND`、`BAD_REQUEST`）返回语义化错误，前端据此提示。

## 环境与运行

- 环境变量经 `@tiny-steps/env/server` 校验后使用，勿直接读 `process.env`。
- 开发：`pnpm run dev:server`（tsx watch，:3000）；构建用 `tsdown`。
