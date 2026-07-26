# tiny-steps · 宝宝记

宝宝成长记录 App —— 记录宝宝的照片、成长日记、身高体重发育曲线与疫苗接种的家庭育儿应用。基于 [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack) 的全栈 TypeScript monorepo。

## 功能

- **用户认证** — 邮箱密码注册/登录/登出，会话保持，全局路由守卫（better-auth）。
- **宝宝档案** — 多宝宝 CRUD、月龄自动计算（compute-on-read，三种格式）、当前宝宝切换。
- **媒体上传** — 照片/视频直传 S3 私有桶（预签名 URL）、客户端缩略图、受控访问、大小/类型校验。
- **成长记录** — 日期/日记/媒体/标签/重要时刻的成长记录 CRUD。
- **成长时间轴** — 倒序游标分页、按月龄分组、重要时刻高亮、类型筛选、无限滚动。
- **成长指标** — 身高体重记录、recharts 成长曲线、月龄范围筛选、同日确认。
- **疫苗记录** — 已接种/待接种档案，下次接种提醒。
- **首页聚合** — 当前宝宝、最近记录、上次身高体重环比的单请求聚合展示。

## 技术栈

- 语言：TypeScript（ESM）
- 前端：React 19 · React Router 7（fs-routes）· TailwindCSS 4 · shadcn/ui · TanStack Query · recharts
- 后端：Hono · tRPC v11（Node 运行时）· better-auth
- 数据库：PostgreSQL · Drizzle ORM
- 存储：AWS S3（S3 兼容，私有桶 + 预签名）
- 工具：pnpm（workspace + catalog）· Turborepo · Biome · Vitest · Playwright

## 目录结构

```
tiny-steps/
├── apps/
│   ├── web/          # 前端 (React Router 7)：src/routes 文件路由、src/components、src/lib
│   └── server/       # 后端入口 (Hono)，挂载 tRPC + better-auth handler
├── packages/
│   ├── api/          # tRPC：routers(baby/media/metric/vaccine/record/dashboard)、auth、lib(age/storage/milestones)
│   ├── db/           # Drizzle schema、queries、migrations
│   ├── ui/           # 共享 shadcn/ui 组件
│   ├── env/          # 类型安全环境变量校验
│   └── config/       # 共享 tsconfig
└── specs/            # 各功能模块 requirements/design/tasks + memory 经验库
```

## 快速开始

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
#    apps/server/.env（必填）：
#      DATABASE_AUTH_MODE=url
#      DATABASE_URL=postgresql://user:pass@localhost:5432/postgres
#      # Aurora PostgreSQL IAM 方式可改为：
#      # DATABASE_AUTH_MODE=iam
#      # DATABASE_AWS_REGION=ap-northeast-1
#      # DATABASE_HOST=<your-cluster-endpoint>
#      # DATABASE_PORT=5432
#      # DATABASE_NAME=postgres
#      # DATABASE_USER=postgres
#      # DATABASE_SSL_ROOT_CERT_PATH=/absolute/path/to/global-bundle.pem
#      CORS_ORIGIN=http://localhost:5173
#      BETTER_AUTH_SECRET=<至少 32 位随机串>
#      BETTER_AUTH_URL=http://localhost:3000
#      AWS_REGION=us-east-1
#      S3_MEDIA_BUCKET=<你的私有桶名>       # AWS 凭据走默认链（~/.aws 或环境变量）
#    apps/web/.env：
#      VITE_SERVER_URL=http://localhost:3000

# 3. 建库并应用 migration
pnpm run db:migrate      # 或 db:push 快速同步

# 4. 运行（web :5173 / server :3000）
pnpm run dev
```

> Aurora PostgreSQL 如果启用 IAM 数据库认证，应用会在连接时动态生成短期 token；本地证书校验有问题时，先从 RDS 下载 `global-bundle.pem` 并设置 `DATABASE_SSL_ROOT_CERT_PATH`。
>
> S3 桶需配置 CORS 允许 web 源（如 http://localhost:5173）的 GET/PUT/POST/HEAD，否则浏览器直传会被拦截。

## 常用命令

| 命令 | 说明 |
| ---- | ---- |
| `pnpm run dev` | 同时运行前后端 |
| `pnpm run dev:web` / `dev:server` | 仅前端 / 仅后端 |
| `pnpm run build` | 构建 |
| `pnpm run check-types` | 类型检查（server/api/ui；web 用 `pnpm -F web typecheck`） |
| `pnpm run check` | Biome lint + 格式化 |
| `pnpm run db:generate` / `db:migrate` / `db:studio` | 生成 migration / 应用 / 可视化 |
| `pnpm -F @tiny-steps/api test` | 后端单测（Vitest） |
| `pnpm -F web test:e2e` | 前端 E2E（Playwright，需先起服务） |

## 接口概览（tRPC）

全部业务 procedure 为 `protectedProcedure`（登录 + 归属校验）：

- `baby` — list/get/create/update/delete/count
- `media` — createUploadUrl / confirmUpload / getAccessUrl(s)
- `record` — timeline / get / create / update / delete
- `metric` — list / latest / create / update / delete
- `vaccine` — list / upcoming / create / update / delete
- `dashboard` — home（首页聚合）

数据访问端到端类型安全，前端类型来自 `@tiny-steps/api`。

## 安全要点

- 私有 S3 桶 + 短期预签名 URL；storage key 由服务端按用户生成（防 IDOR）。
- 所有业务接口校验记录/宝宝归属当前用户；日期/数值 zod 强校验。
- 密码 better-auth 哈希；会话 cookie httpOnly + SameSite；CORS 精确 origin + credentials。

## 待办

- `2.T-005` 头像上传联动（现已解锁，见 `specs/memory/project-status.md`）。
- 未确认媒体 / 孤儿媒体的定时清理任务需接入调度器。
