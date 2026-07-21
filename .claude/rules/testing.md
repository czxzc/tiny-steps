---
description: 测试约定与目标；已接入 Vitest(单测) 与 Playwright(E2E)
---

# 测试

> 现状：已接入 **Vitest**（后端单测，见 `packages/api`，`pnpm -F @tiny-steps/api test`）与 **Playwright**（前端 E2E，见 `apps/web/e2e`，`pnpm -F web test:e2e`）。类型检查（`pnpm run check-types` + `pnpm -F web typecheck`）与 `pnpm run check` 仍是第一道防线。新增测试遵循以下约定。

## 类型即第一道防线

- 提交前必须通过 `pnpm run check-types`（Turbo 运行 `check-types` 任务）——注意它**只覆盖定义了 `check-types` 脚本的包**（`apps/server`、`packages/ui`），**不含 `apps/web`**。
- `apps/web` 用自己的 `typecheck` 脚本（`react-router typegen && tsc`），必须单独跑：`pnpm -F web typecheck`（或 `pnpm --filter web typecheck`），否则前端类型错误会被漏过。
- 充分利用 tRPC/Drizzle 的端到端类型推断，避免 `any` 与不必要的类型断言。

## 引入测试时的约定

- **单元/组件测试**：推荐 Vitest（与 Vite 生态一致），配合 `@testing-library/react` 测试前端组件。
- **测试文件命名**：`*.test.ts` / `*.test.tsx`，就近放置于被测文件同级或 `__tests__/` 目录。
- **后端/tRPC**：直接对 router procedure 调用做单元测试，mock `context`（`packages/api/src/context.ts` 的 `createContext`）。
- **数据库**：优先针对 query 函数测试，使用独立测试数据库或事务回滚，勿污染开发库。
- **E2E**：如需端到端，推荐 Playwright，覆盖登录、宝宝档案创建、成长记录等关键路径。

## 覆盖率

引入测试框架后，核心业务逻辑（api routers、db 查询、成长指标计算）应优先覆盖；UI 展示型组件可后置。
