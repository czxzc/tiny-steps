# baby-profile — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端（`packages/api`）、共享工具（月龄计算）、前端（`apps/web`）

## 功能模块设计

### 模块 1: 宝宝档案数据模型

`packages/db/src/schema/baby.ts`，表 `babies`：
- `id`(uuid, pk)、`userId`(fk→user.id, not null)、`name`(text)、`gender`(text: 'male'|'female'|'other')、`birthday`(date, not null)、`birthTime`(text, null)、`avatarStorageKey`(text, null)、`birthHeight`(numeric, null)、`birthWeight`(numeric, null)、`createdAt`/`updatedAt`(timestamp)。
- 索引：`userId`。
- 头像存**稳定的 `avatarStorageKey`**（对象存储桶内路径），**不存** `avatarUrl`：私有桶下持久化预签名 URL 会过期，持久化公开 URL 又违反隐私要求。读取时经 feature 3 的 `storage.getAccessUrl(key)` 现签发短期 URL。为不与 feature 3 产生构建顺序耦合（feature 2 早于 3），此列为普通 text，不设指向 media 的外键。

### 模块 2: 月龄计算工具（compute-on-read）

`packages/api/src/lib/age.ts`（或 `packages/db` 内共享）：
- `calcAge(birthday: Date, at: Date = now)` → `{ ageDays, ageMonths, years, months, days }`。
- `formatAge(...)` → 三种字符串格式：`Y岁M个月D天`、`出生第N天`、`M月龄`。
- 月龄按「整月数」计算（跨月按日历月递进），天数为自然日差。
- 事件日期早于出生日期时返回错误标志，供上层校验（feature 4/6/7 复用）。

### 模块 3: 档案 CRUD 与当前宝宝

`packages/api/src/routers/baby.ts`（全部 `protectedProcedure`）：
- `list` → 当前用户所有宝宝。
- `get({ id })` → 单个（归属校验）。
- `create(input)` → 创建，返回新宝宝；若用户首个宝宝，自动设为当前。
- `update({ id, ...fields })` → 更新（归属校验）。
- `delete({ id })` → 删除（归属校验，级联/软删由 DB 决定；本期硬删 + 依赖记录一并处理见风险点）。
- 归属校验统一封装：`where userId = ctx.user.id`。

「当前宝宝」策略：前端本地持久化选中 `babyId`（localStorage + React context/store），无需后端状态。`get`/业务查询显式传 `babyId`。

### 模块 4: 前端页面与切换

- `routes/baby.new.tsx`：创建/编辑表单（昵称/性别/生日/出生时间/身高/体重/头像）。复用 `@tiny-steps/ui` 组件，日期选择器（shadcn 无内置则补 `calendar`/`popover`）。
- 当前宝宝 store：`apps/web/src/lib/current-baby.tsx`（context provider + localStorage），提供 `currentBabyId`、`setCurrentBaby`、`babies`。
- 切换 UI：首页头部/`profile` 页宝宝头像点击弹出切换列表。
- 编辑 + 删除二次确认（复用 shadcn `dialog`/`alert-dialog`）。
- 月龄展示统一走 `formatAge`（前端也导入同一工具或经接口返回派生字段）。

## 接口契约

- tRPC `baby.list / baby.get / baby.create / baby.update / baby.delete`，输入 zod 校验（生日必填、性别枚举、数值范围）。
- `baby.get`/`list` 返回体附带派生 `age`（当前时刻的三格式字符串）与原始 `avatarStorageKey`。
- **头像 URL 签发的构建顺序**：核心 CRUD（T-003）早于 feature 3 落地，此时只返回原始 `avatarStorageKey`，**不签发** `avatarUrl`。待 feature 3 的 storage 基座（`3.T-002`）就绪后，由 `2.T-005` 让 `baby.get/list` 复用 `storage.getAccessUrl(avatarStorageKey)` 附加派生 `avatarUrl`（无 key 则 null）。在 feature 3 落地前，前端头像位使用占位图。

## 数据模型

见模块 1。月龄字段不落库到 `babies`；成长记录/指标/疫苗表内的 `babyAgeDays/Months` 作为可选冗余缓存，展示以 compute-on-read 为准。

## 安全考虑

- 所有 procedure `protectedProcedure`，`where userId = ctx.user.id` 强制归属。
- 删除档案前端二次确认；后端校验归属再执行。
- 数值字段（身高体重）zod 范围校验，防非法输入。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 月龄存储 | compute-on-read vs 落库冗余 | 派生计算避免改生日后批量回写，满足 AC-003 且实现简单 |
| 当前宝宝状态 | 前端 localStorage vs 后端字段 | 纯展示态偏好放前端，减少接口与写操作 |
| 生日类型 | date vs timestamp | 生日按天，用 date；出生时间单独存 text（可选） |
| 头像存储 | avatarStorageKey + 读时签发 vs 落库 avatarUrl vs FK→media | 存稳定 key 读时现签，避免 URL 过期/公开泄露，且不与 feature 3 产生构建顺序 FK 耦合 |
