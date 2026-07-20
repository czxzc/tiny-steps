---
title: Playwright E2E 已接入 apps/web，QA 用例放 e2e/ 串行跑
feature: auth-account
type: reusable
tags: [测试, playwright, e2e, qa, vite端口, cors]
date: 2026-07-19
---

**问题/场景**：feature 1 QA 引入 Playwright E2E（此前仓库无测试框架）。后续 feature 的 QA 可直接复用这套设置。

**解法/结论**：
- 依赖：`apps/web` devDep `@playwright/test`；配置 `apps/web/playwright.config.ts`（testDir `./e2e`，reporter list，`baseURL` 用 `WEB_BASE_URL` 覆盖，默认 `http://localhost:5173`）。
- 用例目录 `apps/web/e2e/*.spec.ts`，已在 `apps/web/tsconfig.json` 用 `"exclude": ["e2e"]` 排除出 `tsc` 类型检查（否则 web typecheck 会把测试文件也编译）。运行脚本 `pnpm -F web test:e2e`。
- **必须串行**：config 设 `fullyParallel: false, workers: 1`。auth 用例有文件内顺序依赖（AC-001 先注册账号，后续登录用例复用同一 `QA_EMAIL`），且 `QA_EMAIL` 由模块加载时 `Date.now()` 生成；并行会让各 worker 账号不一致导致登录用例超时。
- `test-results/`、`playwright-report/` 已加入根 `.gitignore`。

**复用方式**：新 feature 写 E2E 就在 `apps/web/e2e/` 加 `*.spec.ts`；跨用例复用账号时保持串行或让每个用例自建账号。跑前先起 web+server，且 **`CORS_ORIGIN` 必须与 web 实际端口一致**。参见 [[env-postgres-and-install]] 里的端口冲突坑（5173 可能被占，web 会漂到 5174 → CORS 拦截）。
