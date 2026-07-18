# growth-timeline — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 后端（`packages/api`，复用 feature 4 表）、前端（`apps/web`）

## 功能模块设计

### 模块 1: 时间轴查询 procedure

`packages/api/src/routers/record.ts` 内新增（或 `timeline.ts`）：
- `timeline({ babyId, filter, cursor, limit })`（`protectedProcedure`）：
  - `filter`: `'all' | 'milestone' | 'photo' | 'video' | 'journal'`。
  - `photo`/`video`：join `media` 按 type 过滤存在性；`journal`：`content` 非空；`milestone`：`isMilestone=true`。
  - 倒序 `recordDate desc, id desc`，游标分页（cursor-based，返回 `nextCursor`）。
  - 每条附：缩略图访问 URL（首图/视频封面预签名）、日记摘要（截断）、派生月龄、标签、isMilestone。
  - 归属校验：`babyId` 属于 `ctx.user`。

### 模块 2: 月龄分组

- 服务端按记录返回逐条 `ageMonths`；前端将连续同「月龄标签」的记录归到一组，渲染分组头（如「6 月龄」）。
- 分组在前端做（分页下服务端分组会跨页断裂），保证滚动加载后仍可合并同组。

### 模块 3: 时间轴页面

`routes/timeline.tsx`：
- 顶部筛选 tab（全部/重要时刻/照片/视频/日记）→ 切换重置分页。
- 卡片：白底、sage 阴影、左侧时间轴连接点（dotted sage，见 DESIGN.md）；重要时刻用 coral 边/星标高亮。
- 缩略图懒加载；点击卡片进入 `record.$id`。
- `useInfiniteQuery`（tanstack）驱动游标分页，触底加载；空状态插画/文案。
- 响应式：移动单列，桌面 `md:grid-cols-2`。

## 接口契约

- tRPC `record.timeline`（输入：babyId、filter、cursor?、limit=20；输出：items[]、nextCursor?）。

## 数据模型

复用 feature 4 `growth_records` + feature 3 `media`。无新表。

## 安全考虑

- 查询强制 `babyId` 归属；媒体缩略图走预签名 URL（不泄露原始 key）。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 分页 | cursor vs offset | cursor 对倒序时间轴稳定、无重复/漏项 |
| 分组位置 | 前端 vs 后端 | 前端分组适配分页边界，避免跨页断组 |
| 缩略图签名 | 逐条 vs 批量 | 查询时批量签发，减少往返 |
