---
title: 鉴权基座 protectedProcedure 已就绪，业务接口直接用
feature: auth-account
type: reusable
tags: [auth, better-auth, trpc, protectedProcedure, session, 鉴权]
date: 2026-07-19
---

**问题/场景**：feature 2-8 的所有业务 tRPC procedure 都需要鉴权 + 宝宝数据归属校验（见 rules/security.md）。

**解法/结论**：
- `packages/api/src/index.ts` 已导出 `protectedProcedure`——校验 `ctx.session`/`ctx.user` 存在，否则 `TRPCError({ code: "UNAUTHORIZED" })`，并把 `session`/`user` 收窄为非空传入下游。
- `packages/api/src/context.ts` 用 `auth.api.getSession({ headers: context.req.raw.headers })` 注入 `{ session, user }`。
- better-auth 实例在 `packages/api/src/auth.ts`（drizzleAdapter + emailAndPassword）。

**复用方式**：新业务 router 里 `import { protectedProcedure, router } from "../index"`，procedure 用 `protectedProcedure`，回调里 `ctx.user.id` 一定非空。归属校验：查询/写入务必带 `where baby.userId = ctx.user.id`（baby 表将在 feature 2 建，外键指向 `user.id`）。input 一律 zod 校验，不信任前端传的 id。参见 [[auth-cross-origin-cookie-guard]]。
