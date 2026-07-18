# vaccine-records — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端（`packages/api`）、前端（`apps/web`）

## 功能模块设计

### 模块 1: 疫苗记录数据模型

`packages/db/src/schema/vaccine.ts`，表 `vaccine_records`：
- `id`(uuid, pk)、`userId`(fk)、`babyId`(fk→babies.id, onDelete cascade)、`vaccineName`(text, not null)、`vaccinationDate`(date, not null)、`location`(text, null)、`batchNo`(text, null)、`nextDate`(date, null)、`note`(text, null)、`babyAgeDays`/`babyAgeMonths`(int, null, 冗余)、`createdAt`/`updatedAt`。
- 索引：`(babyId, vaccinationDate)`。

### 模块 2: 疫苗 CRUD procedures

`packages/api/src/routers/vaccine.ts`（`protectedProcedure`）：
- `list({ babyId })`：已接种列表，按 `vaccinationDate desc` 排序，附派生月龄。
- `upcoming({ babyId })`：待接种，取 `nextDate >= today` 的记录按 `nextDate asc`。
- `create(input)`：校验 vaccinationDate≥birthday。
- `update({ id, ... })` / `delete({ id })`：归属校验。

### 模块 3: 疫苗记录页

`routes/vaccines.tsx`：
- Tab：已接种 / 待接种。
- 已接种：卡片列表（疫苗名 + 接种日期 + 月龄 + 地点/批次），编辑/删除。
- 待接种：基于 nextDate 的提醒卡片（距今天数）。
- 新增/编辑弹窗：名称/日期/地点/批次/下次时间/备注。

## 接口契约

- tRPC `vaccine.list / upcoming / create / update / delete`（zod：名称必填、日期校验）。

## 数据模型

见模块 1。待接种由 `nextDate` 派生，不单独建表。

## 安全考虑

- `protectedProcedure` + babyId 归属校验。
- 日期与文本字段 zod 校验。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 待接种来源 | nextDate 派生 vs 独立计划表 | 本期无标准接种计划，直接用用户填的 nextDate 派生，最简 |
| 排序 | DB 排序 vs 前端排序 | DB 排序 + 索引，稳定高效 |
