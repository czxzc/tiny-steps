# 开发计划索引

## 本次 PRD（2026-07-18）切分为 8 个 feature

| 序号 | feature | 说明 | 依赖 | 状态 |
| ---- | ------- | ---- | ---- | ---- |
| 1 | auth-account | 用户认证与会话（better-auth + protectedProcedure） | - | 待开发 |
| 2 | baby-profile | 宝宝档案 CRUD、月龄计算、多宝宝切换 | 1 | 待开发 |
| 3 | media-upload | 对象存储预签名上传、图片/视频、缩略图 | 1 | 待开发 |
| 4 | growth-record | 成长记录/日记 CRUD、标签、重要时刻标记 | 2, 3 | 待开发 |
| 5 | growth-timeline | 成长时间轴、月龄分组、筛选、高亮 | 4 | 待开发 |
| 6 | growth-metrics | 身高体重记录、成长曲线 | 2 | 待开发 |
| 7 | vaccine-records | 疫苗记录 CRUD、已接种/待接种列表 | 2 | 待开发 |
| 8 | home-dashboard | 首页聚合数据联动 | 2, 4, 6 | 待开发 |

**推荐执行顺序**：1 → 2 →（3、6、7 可并行）→ 4 → 5 → 8

- feature 1 是所有 feature 的鉴权基础，必须最先完成。
- feature 2 是业务数据的根（一切数据归属于宝宝），排在认证之后。
- feature 3（媒体上传）与 6（成长指标）、7（疫苗）无相互依赖，可在 2 完成后并行。
- feature 4（成长记录）需要 2（宝宝）与 3（媒体）就绪。
- feature 5（时间轴）消费 4 的数据。
- feature 8（首页）聚合 2/4/6 的数据，最后做。

## 跨 feature 依赖（全限定 ID）

- `2.T-005`（宝宝头像上传与 URL 签发）依赖 `3.T-002`（storage 基座）与 `3.T-005`（媒体上传组件）；feature 2 核心 CRUD 只存/返回 `avatarStorageKey`，头像 URL 签发随 feature 3 就绪后补上
- `4.T-005`（发布页媒体区）依赖 `3.T-005`（媒体上传组件）
- 所有 feature 的业务 procedure 依赖 `1.T-003`（protectedProcedure）
- `8.T-001`（首页聚合接口）依赖 `2`、`4`、`6` 的查询能力

## ID 编号约定

- 功能需求 / 任务 / 验收标准 ID **在单个 feature 内编号**，跨 feature 用 `{序号}.` 前缀区分。
- 例：`4.T-001` = 序号 4 这个 feature 的 T-001；`3.F-005` = 序号 3 的 F-005。
- **跨 feature 依赖**写全限定 ID，如 `4.T-005 依赖 3.T-005`。

## 本期不做（后续版本）

以下来自需求文档，本期 MVP 明确不实现，登记备查：

- **家庭协作与权限（需求 section 6）**：家庭成员邀请、管理员/编辑者/查看者角色权限。后续作为独立 feature `family-collaboration`。
- 需求 section 9 后续规划项：成长记录智能分类、AI 成长月报、照片时间自动归档、标准生长发育参考曲线（P3/P50/P97）、疫苗接种提醒、评论点赞、相册/纪念册导出。

## 全局技术约定（各 feature design.md 共同遵循）

- **架构**：Turborepo monorepo（Better-T-Stack）。前端 `apps/web`（React 19 + React Router v7 fs-routes + Tailwind + tanstack-query + tRPC client），后端 `apps/server`（Hono + tRPC）。
- **数据库**：`packages/db`，Drizzle ORM + PostgreSQL。schema 按域拆分为 `packages/db/src/schema/*.ts`，在 `schema/index.ts` 统一 re-export。
- **API**：`packages/api/src/routers/*.ts`，每域一个 router 文件，在 `routers/index.ts` 合并进 `appRouter`。输入用 zod 校验。
- **认证**：better-auth（drizzle adapter）。context 注入 `session`/`user`；业务接口一律用 `protectedProcedure`。
- **对象存储**：S3 兼容（Cloudflare R2 / AWS S3），私有桶 + 预签名 URL 直传/访问。
- **月龄计算**：以 `birthday + 目标日期` 在读取时派生 `ageDays`/`ageMonths`（compute-on-read），schema 中的 `babyAgeDays/babyAgeMonths` 仅作可选冗余缓存；改生日后展示自动更新，无需批量回写。
- **设计系统**：遵循 `docs/DESIGN.md`（Nurture Keepsake 主题）与 `packages/ui`（shadcn）。响应式：移动优先 + 桌面多列/居中最大宽度。
- **共享 UI**：优先复用 `@tiny-steps/ui`；缺失的 shadcn 原语用 `npx shadcn@latest add <c> -c packages/ui` 补充。
