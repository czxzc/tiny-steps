---
description: 数据库规范——Drizzle ORM + PostgreSQL
globs: packages/db/**
---

# 数据库

## 技术与位置

- **Drizzle ORM + PostgreSQL**，全部集中在 `packages/db`（`@tiny-steps/db`）。
- Schema 定义在 `packages/db/src/schema/`，通过 `index.ts` 汇总导出。
- db client 在 `packages/db/src/index.ts`：`createDb()` 用 `drizzle-orm/node-postgres`，读取 `env.DATABASE_URL`；导出单例 `db`。
- 配置见 `packages/db/drizzle.config.ts`。

## Schema 约定

- 每个领域表在 `schema/` 下单独成文件（如宝宝、成长记录、媒体、疫苗），再在 `schema/index.ts` re-export，供 `db` 与 tRPC 类型推断使用。
- 表/列命名使用 snake_case（PostgreSQL 惯例），TS 侧字段随 Drizzle 定义。
- 涉及宝宝的记录表都应带 `baby_id` 外键，便于按宝宝归属查询与鉴权。
- 时间戳统一带 `created_at` / `updated_at`。

## Migration 流程

- 修改 schema 后：
  - 快速同步开发库：`pnpm run db:push`
  - 生成 migration 文件：`pnpm run db:generate`
  - 应用 migration：`pnpm run db:migrate`
  - 可视化排查：`pnpm run db:studio`
- **提交涉及 schema 的改动必须附带对应 migration**，不要只 `db:push` 就提交。
- migration 一旦合并入主分支视为不可变，需要变更时新增 migration，不要改历史。

## 查询

- 查询逻辑尽量收敛在 `packages/db` 内导出，供 `packages/api` 的 router 调用，避免在 router 里散落 ORM 细节。
- 用户侧查询务必带上归属过滤条件（如 `where baby_id in 当前用户的 baby`），防止越权读取。
