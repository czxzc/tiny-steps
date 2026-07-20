---
title: 媒体上传就绪——MediaUploader 组件 + media procedures，feature 4/2.T-005 直接复用
feature: media-upload
type: reusable
tags: [media, upload, s3, 预签名, avatar, 发布页, feature4, 缩略图]
date: 2026-07-20
---

**问题/场景**：feature 4（成长记录发布页 `4.T-005`）与 feature 2 头像（`2.T-005`）都要上传/展示媒体。

**解法/结论**：
- **前端组件** `apps/web/src/components/media-uploader.tsx`：`<MediaUploader onChange={(mediaIds)=>...} maxImages maxVideos />`。内部完成 选文件/拍摄→客户端生成缩略图(`lib/media-thumbnail.ts`)→`createUploadUrl`→XHR PUT 原图+缩略图(带进度)→`confirmUpload`，`onChange` 回吐已确认的 `mediaId[]`。头像场景用 `maxImages={1}`、忽略视频。
- **后端接口**（`packages/api/src/routers/media.ts`，全 `protectedProcedure`）：
  - `createUploadUrl({type,contentType,fileName,fileSize})` → `{mediaId, uploadUrl, thumbnailUploadUrl}`（**不返回 storageKey**）。storageKey 服务端按 `userId/yyyy/uuid.ext` 生成（见 [[storage-key-ownership]]）。
  - `confirmUpload({mediaId,thumbnailUploaded,width?,height?,duration?})` → HeadObject 双重校验原图与缩略图大小（超限删对象+拒绝/置空），置 `status='confirmed'`。
  - `getAccessUrl({mediaId})` / `getAccessUrls({ids})` → **仅返回 status='confirmed' 且归属当前用户** 的预签名 GET（含 thumbnailUrl）。展示媒体时用它换短期 URL（可 React Query 缓存至过期前）。
- **存储**：真实 AWS S3 私有桶（env `AWS_REGION` + `S3_MEDIA_BUCKET`，凭据走 `~/.aws` 默认链）。`lib/storage.ts` 提供 getUploadUrl/getAccessUrl/headObjectSize/deleteObject。
- **feature 4 关联**：media 表 `recordId` 是无 FK 的可空列；发布记录时回填 recordId（`attachToRecord` 由 feature 4 实现，校验 record 归属）。

**复用方式**：发布页放 `<MediaUploader onChange>` 收集 mediaIds → 提交 growth-record 时带上 → feature 4 的 attachToRecord 回填 `media.recordId`。展示走 `getAccessUrls`。

**两个待办（非阻断）**：
1. **未确认媒体清理**：`packages/db/src/queries/media.ts` 已备 `listStalePendingMedia(before)`/`deleteMediaByIds(ids)`，但**尚无调度器**触发；需接入 cron/应用层定时任务，删除 >24h 的 pending 记录及其桶对象。
2. **浏览器直传 CORS**：桶 CORS 目前只允许 `http://localhost:5173`，但本地 web 实际跑 `:5174`（5173 被占）→ 浏览器 PUT 会被 CORS 拦；端到端上传的浏览器验证需把 web 跑在 5173 或给桶加 5174。后端预签名/直传已用 curl(无 CORS) 验证通过。
