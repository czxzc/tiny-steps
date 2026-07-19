# growth-metrics — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端（`packages/api`）、前端（`apps/web` + 图表库）

## 功能模块设计

### 模块 1: 成长指标数据模型

`packages/db/src/schema/growth-metric.ts`，表 `growth_metrics`：
- `id`(uuid, pk)、`userId`(fk)、`babyId`(fk→babies.id, onDelete cascade)、`measureDate`(date, not null)、`height`(numeric, null)、`weight`(numeric, null)、`note`(text, null)、`babyAgeDays`/`babyAgeMonths`(int, null, 冗余)、`createdAt`/`updatedAt`。
- 约束：height 或 weight 至少一非空。
- 索引：`(babyId, measureDate)`。

### 模块 2: 指标 CRUD procedures

`packages/api/src/routers/metric.ts`（`protectedProcedure`）：
- `list({ babyId, range })`：`range` = `'0-6'|'6-12'|'12-24'|'all'`。**月龄区间过滤须在查询时用当前 `baby.birthday` 与每条 `measureDate` 实时计算**（compute-on-read），不得依赖冗余的 `babyAgeMonths` 缓存列——生日被编辑后缓存值会陈旧/为 null，与「改生日后所有记录月龄随之更新」的要求冲突。实现方式：按 `measureDate` 落入 `[birthday + n 月, birthday + m 月)` 区间过滤（SQL 侧按日期边界，或取回后在应用层按实时月龄过滤）。按 `measureDate asc` 返回（曲线用），每条附实时派生月龄。
- `create(input)`：校验 measureDate≥birthday、身高/体重范围合理（如 20-150cm、0.5-50kg）；`checkDuplicate` 返回同日是否已有记录（前端据此弹确认）。
- `update({ id, ... })` / `delete({ id })`：归属校验。
- `latest({ babyId })`：最近一条（供首页复用）。

### 模块 3: 成长指标页

`routes/growth.tsx`：
- 顶部：最近一次记录（身高/体重 + 环比）、月龄范围筛选 tab、新增按钮。
- 身高曲线（sage 线）+ 体重曲线（coral 线），点为大号软圆点，仅浅色横向虚线网格（DESIGN.md）。
- 历史记录列表（可编辑/删除）。
- 新增/编辑弹窗：日期 + 身高 + 体重 + 备注；提交前若同日已有记录，弹确认（覆盖最近一条 / 保留新增多条）。

### 模块 4: 图表实现

- 引入 `recharts`（`apps/web` 依赖）：`LineChart` + `ResponsiveContainer`。
- 横轴支持切换「月龄 / 日期」；Tooltip 显示具体数值。
- 身高、体重可分两个图或双轴单图；本期两个独立图更清晰。

## 接口契约

- tRPC `metric.list / create / update / delete / latest`（zod：数值范围、range 枚举、measureDate）。
- `create` 前可调 `metric.checkDuplicate({ babyId, measureDate })` 或在 `create` 返回 `duplicated` 提示（本期用 `create` 加 `force` 标志：未 force 且同日已存在则返回需确认）。

## 数据模型

见模块 1。曲线数据即 `list` 结果（按日期升序）。

## 安全考虑

- `protectedProcedure` + babyId 归属校验。
- 身高/体重 zod 范围校验，防误输极端值污染曲线。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 图表库 | recharts vs 手写 SVG vs visx | recharts 上手快、React 友好，满足折线+tooltip 需求 |
| 同日多条 | force 标志确认 vs 直接多条 | 满足需求「提醒确认覆盖或保留」，默认提醒 |
| 身高体重同表 | 单表两列 vs 拆两表 | 通常同次测量一起记录，单表更自然，允许单列为空 |
