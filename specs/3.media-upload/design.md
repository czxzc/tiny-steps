# media-upload — 技术设计

## 设计版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始设计 |

## 项目架构

- 架构类型: Turborepo monorepo（Better-T-Stack）
- 涉及层: 数据库（`packages/db`）、后端（`packages/api` + 对象存储客户端）、前端（`apps/web` 上传组件）、环境（`packages/env`）

## 功能模块设计

### 模块 1: 媒体数据模型

`packages/db/src/schema/media.ts`，表 `media`：
- `id`(uuid, pk)、`userId`(fk→user.id)、`recordId`(uuid, null, **无外键约束**，仅普通列，先传后关联，索引)、`type`(text: 'image'|'video')、`status`(text: 'pending'|'confirmed', default 'pending')、`storageKey`(text, 桶内路径)、`thumbnailKey`(text, null)、`duration`(numeric, null)、`width`/`height`(int, null)、`createdAt`。
- 注 1：为解耦，上传先创建 media 记录（recordId 空），发布记录时回填 recordId。
- 注 2：`recordId` **不设 DB 外键**指向 `growth_records`——feature 3 早于 feature 4 构建，加 FK 会因目标表不存在而阻塞本 feature 的 migration。关联在应用层维护（`attachToRecord` 校验），如需 DB 级约束可由 feature 4 的 migration 追加。
- 注 3：不落库 `url`，访问一律运行时用 `storageKey` 签发预签名 GET。

### 模块 2: 对象存储客户端

`packages/api/src/lib/storage.ts`：
- 用 `@aws-sdk/client-s3` 构造 S3Client（endpoint/region/credentials 从 env）。私有桶。
- `getUploadUrl(key, contentType)` → `@aws-sdk/s3-request-presigner` 生成预签名 PUT（短 TTL，如 300s）。
- `getAccessUrl(key)` → 预签名 GET（短 TTL）。
- env 新增：`S3_ENDPOINT`、`S3_REGION`、`S3_BUCKET`、`S3_ACCESS_KEY_ID`、`S3_SECRET_ACCESS_KEY`、`S3_PUBLIC_URL`(可选 CDN)。

### 模块 3: 上传/访问 procedures

`packages/api/src/routers/media.ts`（`protectedProcedure`）：
- `createUploadUrl({ type, contentType, fileName, fileSize })` → 校验类型/后缀/**文件大小**（图片≤10MB、视频≤100MB，超限直接拒绝不签发 URL），生成 `storageKey`（`userId/yyyy/uuid.ext`）与 `thumbnailKey`（`userId/yyyy/uuid_thumb.jpg`），返回 `{ mediaId, uploadUrl, storageKey, thumbnailUploadUrl, thumbnailKey }`。原图/视频 PUT 到 `uploadUrl`，客户端生成的缩略图 PUT 到 `thumbnailUploadUrl`（图片类型必有缩略图；视频类型上传封面帧到 thumbnailUploadUrl）。两个预签名 PUT 均由 `storage.getUploadUrl` 分别签发。**大小防绕过**：预签名 PUT 无法通过 Content-Length 条件限制上传大小，因此在 `confirmUpload` 时服务端通过 `HeadObject` 检查实际上传文件大小，超限则删除对象并返回错误。**未确认上传清理**：media 记录新增 `status` 字段（'pending'/'confirmed'），`createUploadUrl` 创建记录时 status='pending'，`confirmUpload` 成功后更新为 'confirmed'。定时任务（cron 或应用层调度）每日扫描 `status='pending'` 且 `createdAt` 超过 24 小时的记录，通过 `DeleteObject` 删除对应 `storageKey`/`thumbnailKey` 的桶内对象，再删除 DB 记录。storageKey 格式保持 `userId/yyyy/uuid.ext` 不变。
- `confirmUpload({ mediaId, thumbnailUploaded, duration?, width?, height? })` → 通过 `HeadObject` 校验实际上传大小（超限则删除对象并返回错误），校验通过后将 `status` 更新为 'confirmed'、回填元数据；`thumbnailUploaded=true` 时持久化 `thumbnailKey`（key 在 createUploadUrl 已确定并暂存于 media 记录，confirm 仅确认其有效），否则清空 thumbnailKey。
- `getAccessUrl({ mediaId })` / 批量 `getAccessUrls({ ids })` → 归属校验后返回预签名 GET URL。
- ~~`attachToRecord`~~ → **移至 feature 4（growth-record）实现**：feature 3 构建时 `growth_records` 表尚不存在，无法校验 `recordId` 归属；该 procedure 在 feature 4 的 media 关联任务中实现。

### 模块 4: 前端上传组件

`apps/web/src/components/media-uploader.tsx`：
- `<input type="file" accept="image/*,video/*" multiple>` 支持从相册选择文件；另设独立的拍摄按钮（带 `capture` 属性）用于直接拍照/录像，两者分开避免移动端强制打开相机而无法选择已有照片。
- 流程：选文件 → 客户端压缩图片（canvas）/ 抽视频首帧封面（`<video>`+canvas）生成缩略图 blob → 调 `createUploadUrl`（拿到原图与缩略图两个 PUT URL）→ XHR PUT 原文件到 `uploadUrl`（带 `onprogress` 显示进度）+ XHR PUT 缩略图到 `thumbnailUploadUrl` → 两者成功后 `confirmUpload({ thumbnailUploaded: true, ... })`。
- UI：缩略预览网格、每项进度条、失败态 + 重试按钮、数量上限校验（图≤9/视频≤3）。
- 受控访问：展示时用 `getAccessUrls` 换预签名 URL（可 React Query 缓存至过期前）。

## 接口契约

- tRPC `media.createUploadUrl / confirmUpload / getAccessUrl / getAccessUrls`。`createUploadUrl` 同时返回原文件与缩略图两个预签名 PUT URL。`attachToRecord` 由 feature 4 实现。
- 直传：前端对 `uploadUrl` 与 `thumbnailUploadUrl` 分别发 HTTP PUT（不经 tRPC/服务器中转）。

## 数据模型

见模块 1。缩略图与原图分别存 `thumbnailKey`/`storageKey`。

## 安全考虑

- 私有桶，任何访问都经预签名短期 URL；公开直链应被拒绝（AC-004）。
- `createUploadUrl` 校验 contentType 白名单、扩展名与文件大小；`confirmUpload` 通过 `HeadObject` 二次校验实际上传大小，超限删除对象并拒绝确认；`storageKey` 前缀含 `userId`，天然隔离。
- `getAccessUrl` 校验 media 归属当前用户。
- 预签名 TTL 短（上传 5min、访问 5-15min）。

## 技术决策

| 决策 | 选项 | 理由 |
| ---- | ---- | ---- |
| 存储 | R2/S3 私有桶 vs 本地磁盘 | 云端、成本低、支持视频与扩容（用户已确认 S3 兼容） |
| 上传方式 | 预签名直传 vs 服务器中转 | 直传省服务器带宽、支持大文件、进度可控 |
| 进度获取 | XHR vs fetch | XHR 提供 upload.onprogress，fetch 无原生上传进度 |
| 缩略图 | 客户端生成 vs 服务端转码 | 本期客户端 canvas 生成，避免引入转码服务；后续可加服务端 |
