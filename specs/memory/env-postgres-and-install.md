---
title: 本地环境——Postgres 起法 + pnpm 原生绑定坑 + better-auth schema 生成流程
feature: auth-account
type: env
tags: [环境, postgres, pnpm, rolldown, drizzle, better-auth, migration]
date: 2026-07-19
---

**问题/场景**：首次开发遇到多个环境阻塞，记录避免后续 feature 重踩。

**解法/结论**：
- **Postgres**：本机无 docker/compose。用 `brew install postgresql@16` + `brew services start postgresql@16`。brew 初始化的超级用户是 OS 用户名(zc)，但 `apps/server/.env` 的 `DATABASE_URL` 用 `postgres:密码@localhost:5432/postgres`，需手动建角色：`CREATE ROLE postgres LOGIN SUPERUSER PASSWORD '<.env里的密码>'`。`postgres` 库 initdb 已自带。
- **pnpm 原生绑定坑**：`pnpm install` 后 `react-router typegen`/`vite`(rolldown) 报 `Cannot find module rolldown-binding.darwin-arm64.node`——平台可选依赖没装上。修复：`pnpm install --force` 重新拉取（会补上 `@rolldown/binding-darwin-arm64`）。注意本机 pnpm 是 9.15.9，CLAUDE.md 写 pnpm 11，install 时会弹「reinstall from scratch」交互，非交互跑用 `yes | pnpm install`。
- **better-auth schema 生成**：`npx @better-auth/cli generate --config packages/api/src/auth.ts --output packages/db/src/schema/auth.ts -y`，跑前先 `set -a; . ./apps/server/.env; set +a` 加载 env（config 会校验 env）。生成后在 `schema/index.ts` re-export，再 `pnpm -F @tiny-steps/db db:generate` + `db:migrate`。migration 文件已入库 `packages/db/src/migrations/`。

**复用方式**：feature 3/6/7 等要新建表时，改 `packages/db/src/schema/*.ts` → re-export → `db:generate` → `db:migrate`（drizzle.config.ts 已自动注入 `../../apps/server/.env`，命令行无需再手动 source）。跑 web typecheck 用 `pnpm -F web typecheck`（check-types 不含 web）。
