# home-dashboard — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 后端（`packages/api`，聚合已有表）、前端（`apps/web/src/routes/_index.tsx`）

## 功能模块设计

### 模块 1: 首页聚合 procedure

`packages/api/src/routers/dashboard.ts`（`protectedProcedure`）：
- `home({ babyId })` 返回：
  - `baby`: 头像 URL（预签名）、昵称、生日、派生当前月龄（三格式）。
  - `latestRecord`: 最近一条成长记录（首图缩略预签名 URL + 摘要 + recordDate + 当时月龄）。
  - `latestMetric`: 最近一条身高体重 + 与上一条的环比差值（height/weight delta）。
  - 均可为 null（无数据），前端出空状态。
- 复用 feature 2/4/6 的查询逻辑，单次 RPC 组装，减少往返。

### 模块 2: 首页数据联动

`routes/_index.tsx`（替换现有硬编码）：
- 顶部宝宝卡：接 `baby`（头像/昵称/月龄/生日格式化）。无宝宝 → 引导「创建宝宝档案」跳 `baby.new`。
- 主 CTA「写成长记录」→ `/record/new`（已存在）。
- 快捷入口三宫格 → `/timeline`、`/growth`、`/vaccines`（已存在，保持）。
- 最近动态卡：接 `latestRecord`（缩略图 + 摘要 + 相对时间）；无记录空状态。
- 统计卡：接 `latestMetric`（上次体重/身高 + 环比 ↑/↓）；无数据隐藏或占位。
- 当前宝宝来自 feature 2 current-baby store；顶部支持切换（复用 `2.T-006`）。

## 接口契约

- tRPC `dashboard.home({ babyId })` → `{ baby, latestRecord|null, latestMetric|null }`。

## 数据模型

无新表，聚合 `babies` / `growth_records` / `media` / `growth_metrics`。

## 安全考虑

- `protectedProcedure` + babyId 归属校验；媒体走预签名 URL。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 聚合方式 | 单 `home` 聚合 RPC vs 前端多查询并行 | 单 RPC 减少往返、利于首屏 <2s；tRPC 内部并发查询 |
| 环比口径 | 与上一条记录差 vs 固定一月前 | 与上一条记录差实现简单、语义清晰，先满足展示 |
