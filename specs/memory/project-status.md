---
name: project-status
description: 全部 8 个 feature 的完成状态与唯一遗留任务 2.T-005（头像）
metadata:
  type: project
tags: [进度, dashboard, feature8, 2.T-005, 头像, 收尾]
date: 2026-07-21
---

**MVP 8 个 feature 全部实现**（截至 2026-07-21）：1 auth、2 baby-profile、3 media-upload、4 growth-record、5 growth-timeline、6 growth-metrics、7 vaccine-records、8 home-dashboard。48 个 task 完成 47。

**feature 8 首页**：`dashboard.home({babyId, today?})` 聚合当前宝宝(头像预签名URL+三格式月龄)、最近记录(仅缩略图URL+摘要+当时月龄+重要时刻)、最近指标(身高体重+较上次 delta，isFirst 降级)；`_index.tsx` 已用真实数据替换 mock（宝宝卡/CTA/快捷入口/最近动态/统计卡/无宝宝引导/isError 态）。查询 `getLatestRecord`(record.ts)、`getRecentMetrics`(metric.ts)。

**唯一遗留：`2.T-005` 头像**（现已解锁，feature 3 就绪）。要做的：
1. `baby.new.tsx` 头像位接入 `<MediaUploader maxImages={1}>`（现为占位相机图标），拿到 mediaId 后取其 storageKey 存进 `babies.avatarStorageKey`。注意：`baby.create/update` 目前**不接受** avatarStorageKey（[[storage-key-ownership]] 的 IDOR 加固）——需改为接受一个 `avatarMediaId`，服务端校验该 media 归属当前用户后取其 storageKey 写入，别直接信前端传 key。
2. `baby.get/list` 已返回 `avatarStorageKey`；加派生 `avatarUrl`（`storage.getAccessUrl(avatarStorageKey)`，无则 null）。`dashboard.home` 已经在签 `baby.avatarUrl`，baby list/get 补齐后头像即全链路可用。

**未接调度器的清理任务**（见 [[media-upload-conventions]]）：未确认媒体（pending>24h）、记录删除后的孤儿媒体。

**Git**：每个 feature 一个 `feat/N-*` 分支，逐个提交，均未合并到 main/master。参见 [[baby-profile-conventions]]、[[metrics-vaccine-ready]]、[[growth-record-ready]]。
