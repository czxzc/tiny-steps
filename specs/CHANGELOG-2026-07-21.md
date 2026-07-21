# 变更日志 — 2026-07-21

本次开发实现 PRD（2026-07-18）切分的 8 个 feature（MVP）。每个 feature 一个 `feat/N-*` 分支逐个提交。
唯一遗留：`2.T-005` 头像上传联动（feature 3 就绪后可回补）。

## Feature 1: auth-account 用户认证
### 新增
- 邮箱密码注册/登录/登出、会话保持、tRPC `protectedProcedure`、前端全局路由守卫。
### 关键文件
- `packages/api/src/auth.ts` — better-auth（drizzleAdapter + emailAndPassword）
- `packages/api/src/context.ts` / `index.ts` — session 注入 + protectedProcedure
- `packages/db/src/schema/auth.ts` — user/session/account/verification（migration 0000）
- `apps/web/src/root.tsx` — clientLoader 守卫；`routes/{login,register}.tsx`
### 架构决策
- 跨源 httpOnly cookie：web(:5173) 与 api(:3000) 分离，守卫走 clientLoader（web SSR 读不到 API 域 cookie），真实边界是服务端 protectedProcedure。

## Feature 2: baby-profile 宝宝档案
### 新增
- babies CRUD、月龄 compute-on-read（三格式）、当前宝宝 store + 切换、删除二次确认。
### 关键文件
- `packages/db/src/schema/baby.ts`（migration 0001）、`queries/baby.ts`
- `packages/api/src/lib/age.ts` + `age.test.ts`（Vitest）、`routers/baby.ts`
- `apps/web/src/lib/current-baby.tsx`、`components/baby-switcher.tsx`、`routes/baby.new.tsx`
### 架构决策
- 月龄不落库，读取时按 birthday 派生；改生日展示自动更新。日期「不晚于今天」用 min(客户端 today, 服务端+1日) 上界防伪造。

## Feature 3: media-upload 媒体上传
### 新增
- S3 私有桶预签名直传、客户端缩略图、confirmUpload 二次大小校验、受控访问（仅 confirmed）。
### 关键文件
- `packages/db/src/schema/media.ts`（migration 0002）、`queries/media.ts`
- `packages/api/src/lib/storage.ts`、`routers/media.ts`
- `apps/web/src/lib/media-thumbnail.ts`、`components/media-uploader.tsx`
### 架构决策
- storage key 服务端按 `userId/yyyy/uuid` 生成（防 IDOR）；预签名 PUT 无法限体积 → confirmUpload HeadObject 复核并清理超限。

## Feature 4: growth-record 成长记录
### 新增
- 日期/日记/媒体/标签/重要时刻记录 CRUD；media↔record 关联（syncRecordMedia）。
### 关键文件
- `packages/db/src/schema/growth-record.ts`（migration 0004）、`queries/record.ts`
- `packages/api/src/routers/record.ts`、`lib/milestones.ts`
- `apps/web/src/routes/{record.new,record.$id}.tsx`
### 架构决策
- 媒体关联前校验全部存在/归属/confirmed/未被占用（防空记录绕过 + 防偷媒体）。

## Feature 5: growth-timeline 成长时间轴
### 新增
- `record.timeline` 倒序游标分页 + filter（all/milestone/photo/video/journal）+ 封面缩略图；无限滚动 + 月龄分组页。
### 关键文件
- `packages/db/src/queries/record.ts`（listTimelineRecords）、`routers/record.ts`（timeline）
- `apps/web/src/routes/timeline.tsx`（useInfiniteQuery + IntersectionObserver）
### 架构决策
- 游标 (recordDate date-only, id) 保证不重不漏；列表只签缩略图 URL，不泄露原图。

## Feature 6: growth-metrics 成长指标
### 新增
- 身高体重 CRUD、月龄区间筛选（compute-on-read）、同日确认（覆盖最近一条/保留）、recharts 双曲线。
### 关键文件
- `packages/db/src/schema/growth-metric.ts`（migration 0003）、`queries/metric.ts`
- `packages/api/src/routers/metric.ts`、`apps/web/src/routes/growth.tsx` + `components/growth-chart.tsx`
### 架构决策
- 两个全栈 subagent 并行构建 6/7；Queen 预置共享 schema/barrel/单 migration 避免冲突。

## Feature 7: vaccine-records 疫苗记录
### 新增
- 疫苗 CRUD、已接种列表、待接种（nextDate≥today + daysUntil）。
### 关键文件
- `packages/db/src/schema/vaccine.ts`（migration 0003，与 6 合并）、`queries/vaccine.ts`
- `packages/api/src/routers/vaccine.ts`、`apps/web/src/routes/vaccines.tsx` + `components/vaccine-*.tsx`
### 架构决策
- 接种日 ≥出生 ≤今天、nextDate ≥接种日；待接种由 nextDate 派生，不建表。

## Feature 8: home-dashboard 首页
### 新增
- `dashboard.home` 单请求聚合（宝宝+月龄 / 最近记录 / 最近指标+较上次环比）；首页真实数据替换 mock。
### 关键文件
- `packages/api/src/routers/dashboard.ts`、`queries/{record,metric}.ts`（getLatestRecord/getRecentMetrics）
- `apps/web/src/routes/_index.tsx`
### 架构决策
- 单聚合 RPC 内部并发查询减少往返；环比口径「与上一条记录差」，UI 标「较上次」。
