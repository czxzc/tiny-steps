# growth-record — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端（`packages/api`）、前端（`apps/web`）

## 功能模块设计

### 模块 1: 成长记录数据模型

`packages/db/src/schema/growth-record.ts`，表 `growth_records`：
- `id`(uuid, pk)、`userId`(fk)、`babyId`(fk→babies.id, onDelete cascade)、`recordDate`(date, not null)、`content`(text, null)、`tags`(text[] / jsonb)、`isMilestone`(boolean, default false)、`milestoneName`(text, null)、`babyAgeDays`/`babyAgeMonths`(int, null, 冗余缓存)、`createdAt`/`updatedAt`。
- 媒体通过 `media.recordId` 反向关联（feature 3）。
- 索引：`(babyId, recordDate desc)`。

### 模块 2: 记录 CRUD procedures

`packages/api/src/routers/record.ts`（`protectedProcedure`）：
- `create(input)`：校验 `recordDate >= baby.birthday`（用 feature 2 的 age 工具，早于则 `BAD_REQUEST`）；校验「content 或 mediaIds 至少一非空」；content 长度 ≤2000；写记录后调用本 feature 实现的 `media.attachToRecord`（见下）关联媒体；写入冗余月龄。
- `update({ id, ... })`：归属校验 + 同上校验。
- `delete({ id })`：归属校验（媒体随之解绑/删除）。
- `get({ id })`：返回记录 + 关联媒体（附预签名访问 URL）+ 派生月龄。
- 标签为受控集合 + 允许自定义；重要时刻 `isMilestone=true` 时 `milestoneName` 必填。

### 模块 3: 发布记录页

`routes/record.new.tsx`：
- 日期选择（默认今天）、日记输入（字数计数 + 2000 上限）、标签多选 chips、重要时刻开关 + 事件选择（预设下拉 + 自定义输入）。
- 媒体上传区：复用 `components/media-uploader.tsx`（feature 3），得到 `mediaIds` 一并提交。
- 提交调用 `record.create`；成功后跳转记录详情或时间轴。
- 当前宝宝取自 feature 2 的 current-baby store。

### 模块 4: 记录详情/编辑

`routes/record.$id.tsx`：
- 展示媒体（预签名 URL）、日记、标签、月龄、重要时刻标识。
- 编辑（复用发布页表单，预填）、删除二次确认。

## 接口契约

- tRPC `record.create / update / delete / get`（输入 zod：recordDate、content≤2000、tags[]、isMilestone+milestoneName 条件必填、mediaIds[]）。
- 本 feature 实现 `media.attachToRecord({ recordId, mediaIds })`：`protectedProcedure`，校验 `recordId` 归属当前用户 + `mediaIds` 归属当前用户，将 `media.recordId` 指向该记录（feature 3 已预留 `media.recordId` 字段但未实现该 procedure）。`record.create/update/delete` 内部复用它维护关联/解绑。

## 数据模型

见模块 1。预设重要时刻事件常量放 `packages/api/src/lib/milestones.ts`（第一次抬头/翻身/独坐/爬行/站立/走路/叫爸妈/长牙/吃辅食/过生日）。

## 安全考虑

- `protectedProcedure` + `babyId` 归属当前用户校验（防止给他人宝宝写记录）。
- content 长度与标签白名单校验；媒体归属校验（attach 时确认 media.userId == user）。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| tags 存储 | text[]/jsonb vs 关联表 | 标签为轻量枚举+自定义，数组列足够，避免多表 join |
| 媒体关联 | media.recordId 反向 vs 记录内嵌数组 | 反向外键便于先传后关联与独立生命周期 |
| 校验位置 | 服务端 zod + 业务校验 | 前端提示 + 服务端强校验双保险 |
