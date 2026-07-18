# media-upload — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/3.media-upload/

## 任务列表

### 功能 1: 存储与数据

- [ ] T-001: 定义 `media` schema（recordId 为可空普通列**不加 FK**并加索引、type、storageKey、thumbnailKey）并 generate + migrate ~15min
- [ ] T-002: S3 客户端 `lib/storage.ts` + env 变量（endpoint/region/bucket/keys） ~15min

### 功能 2: 上传/访问接口

- [ ] T-003: `createUploadUrl`（同时签发原文件 + 缩略图两个预签名 PUT URL）+ `confirmUpload` procedures（类型校验、storageKey/thumbnailKey 生成、元数据回填） ~30min
- [ ] T-004: `getAccessUrl(s)` 受控访问 procedures（归属校验） ~15min

### 功能 3: 前端上传组件

- [ ] T-005: 媒体上传组件（多选/拍摄、XHR 进度、失败重试、数量上限、缩略预览） ~30min
- [ ] T-006: 缩略图生成（图片 canvas 压缩 + 视频首帧封面）+ PUT 到 `thumbnailUploadUrl` 接入上传流程 ~30min

## 依赖关系

- T-003 依赖 T-001、T-002
- T-004 依赖 T-001
- T-005 依赖 T-003、T-004
- T-006 依赖 T-005
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）
- 被依赖：`2.T-005`（头像）、`4.T-005`（发布页媒体区）复用 T-005 组件

## 风险点

- R2/S3 的 CORS 需允许来自 web 源的 PUT（含 `Content-Type` header），否则直传被浏览器拦截。
- 视频首帧抽取在部分移动浏览器受限（需 `playsinline`/用户手势），失败时回退默认封面。
- 预签名 URL 过期与前端缓存的时序需处理（快到期重新签发）。
