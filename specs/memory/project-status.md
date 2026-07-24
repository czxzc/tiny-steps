---
name: project-status
description: 全部 8 个 feature 的完成状态与唯一遗留任务 2.T-005（头像）
metadata:
  type: project
tags: [进度, dashboard, feature8, 2.T-005, 头像, 收尾]
date: 2026-07-21
---

**MVP 8 个 feature、48/48 task 全部完成**（截至 2026-07-24）：1 auth、2 baby-profile、3 media-upload、4 growth-record、5 growth-timeline、6 growth-metrics、7 vaccine-records、8 home-dashboard。

**feature 8 首页**：`dashboard.home({babyId, today?})` 聚合当前宝宝(头像预签名URL+三格式月龄)、最近记录(仅缩略图URL+摘要+当时月龄+重要时刻)、最近指标(身高体重+较上次 delta，isFirst 降级)；`_index.tsx` 已用真实数据替换 mock（宝宝卡/CTA/快捷入口/最近动态/统计卡/无宝宝引导/isError 态）。查询 `getLatestRecord`(record.ts)、`getRecentMetrics`(metric.ts)。

**2.T-005 头像已完成**：`baby` create/update 接受 `avatarMediaId`（服务端 `resolveAvatarStorageKey` 校验该 media 归属+confirmed+image 后取 storageKey 写 `babies.avatarStorageKey`，防 IDOR，见 [[storage-key-ownership]]）；`baby.get/list`/`dashboard.home` 均派生 `avatarUrl`（预签名）。前端 `baby.new.tsx` 头像位用 `<MediaUploader maxImages={1} maxVideos={0}>`，上传中禁用提交。

**未接调度器的清理任务**（见 [[media-upload-conventions]]）：未确认媒体（pending>24h）、记录删除后的孤儿媒体。

**Git**：每个 feature 一个 `feat/N-*` 分支，逐个提交，均未合并到 main/master。参见 [[baby-profile-conventions]]、[[metrics-vaccine-ready]]、[[growth-record-ready]]。
