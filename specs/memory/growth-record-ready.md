---
title: 成长记录就绪（feature 4）——时间轴 feature 5 / 首页 feature 8 可消费
feature: growth-record
type: reusable
tags: [record, growth-record, timeline, feature5, feature8, media关联, milestone]
date: 2026-07-21
---

**问题/场景**：feature 5（时间轴）消费成长记录列表并按月龄分组/高亮重要时刻；feature 8（首页）展示最近记录。

**解法/结论**：
- **表 `growth_records`**（`packages/db/src/schema/growth-record.ts`）：babyId→babies cascade、recordDate、content、tags(jsonb string[])、isMilestone、milestoneName、冗余月龄；migration 0004。
- **接口 `packages/api/src/routers/record.ts`**（全 protectedProcedure + babyId/record 归属）：`record.get({id})`（记录 + 派生月龄 + **关联媒体的预签名访问 URL** `media:[{id,type,url,thumbnailUrl}]`）、`create/update/delete`。
- **时间轴列表查询已备好**：`packages/db/src/queries/record.ts` 的 `listRecordsByBaby(babyId, userId)`（recordDate desc）——**feature 5 直接用它**（在 record router 里加个 `list({babyId})` procedure 包装即可，或新建 timeline router）。
- **媒体关联** `packages/db/src/queries/media.ts` 的 `syncRecordMedia(recordId, userId, mediaIds)`：把 mediaIds 挂到记录、解绑其余;只挂 confirmed + 未被别的记录占用的媒体。record 详情用 `listMediaByRecordId` 取媒体再签 URL。
- **发布页/详情页**：`routes/record.new.tsx`（复用 `MediaUploader`，见 [[media-upload-conventions]]；日期/日记 2000 字/标签多选/重要时刻）、`routes/record.$id.tsx`（媒体网格 + 日记 + 标签 + 月龄 + 编辑/删除）。预设常量 `packages/api/src/lib/milestones.ts`（前端因不能 import 服务端包，在 record.new.tsx 里复制了同一份，改动需两边同步）。

**安全要点（已加固）**：媒体关联前校验 `mediaIds` 全部存在/归属/confirmed/未被占用（防空记录绕过 + 防偷媒体）；日期 ≥出生 ≤今天（bounded today，见 [[metrics-vaccine-ready]] 同款）。

**已知待办（非阻断）**：record 写入与 media sync 未包事务（部分失败可重编辑恢复）；孤儿媒体（上传未发布）清理待调度器（见 [[media-upload-conventions]]）。

**复用方式**：feature 5 用 `listRecordsByBaby` 出列表 → 按 `age.months`/`recordDate` 分组、`isMilestone` 高亮、`media[0].thumbnailUrl` 做封面。feature 8 首页取最近 N 条。

**feature 5 已实现**：`record.timeline({babyId, filter, cursor?, limit})` —— 倒序 (recordDate desc, id desc) 游标分页 + filter(all/milestone/photo/video/journal)，每条附 `coverUrl`(**仅缩略图**)/summary/ageMonths/tags/isMilestone/mediaCount，返回 `{items, nextCursor}`。前端 `routes/timeline.tsx` 用 `useInfiniteQuery` + IntersectionObserver 触底加载 + 前端按 ageMonths 分组。**feature 8 首页**可直接调 `record.timeline({babyId, limit:3})` 取最近 3 条动态。查询 `listTimelineRecords` 在 `queries/record.ts`。
