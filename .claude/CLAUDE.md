# tiny-steps

宝宝成长记录 App（"宝宝记"）——记录宝宝照片、成长事件、身高体重发育曲线与疫苗接种的家庭育儿应用。基于 Better-T-Stack 的全栈 TypeScript monorepo。

## 技术栈

- 语言: TypeScript (ESM, `"type": "module"`)
- 前端: React 19 + React Router 7 (framework mode) + TailwindCSS 4 + shadcn/ui
- 后端: Hono + tRPC v11 (Node.js 运行时)
- 数据库: PostgreSQL + Drizzle ORM
- 数据获取: TanStack Query + @trpc/tanstack-react-query
- 包管理: pnpm 11 (workspace + catalog)
- 构建/任务编排: Turborepo
- Lint/格式化: Biome

## 常用命令

- 安装依赖: `pnpm install`
- 开发运行(全部): `pnpm run dev`
- 仅前端: `pnpm run dev:web` (http://localhost:5173)
- 仅后端: `pnpm run dev:server` (http://localhost:3000)
- 构建: `pnpm run build`
- 类型检查: `pnpm run check-types`
- Lint + 格式化(自动修复): `pnpm run check`
- 推送 schema 到数据库: `pnpm run db:push`
- 生成 migration: `pnpm run db:generate`
- 执行 migration: `pnpm run db:migrate`
- 数据库可视化: `pnpm run db:studio`

## 目录结构

```
tiny-steps/
├── apps/
│   ├── web/          # 前端 (React Router 7)，src/routes 文件路由，src/components 页面组件
│   └── server/       # 后端入口 (Hono)，挂载 tRPC handler，src/index.ts
├── packages/
│   ├── api/          # tRPC 定义：initTRPC、routers、context（前后端共享类型）
│   ├── db/           # Drizzle schema、db client、drizzle.config.ts
│   ├── ui/           # 共享 shadcn/ui 基础组件与样式 (@tiny-steps/ui)
│   ├── env/          # 类型安全的环境变量校验 (@tiny-steps/env)
│   └── config/       # 共享 tsconfig 等配置
├── specs/            # 各功能模块的 requirements/design/tasks 规格文档
└── docs/             # 设计与需求文档
```

## 规则

@rules/coding-style.md
@rules/testing.md
@rules/security.md
@rules/git-workflow.md
@rules/frontend.md
@rules/backend-api.md
@rules/database.md
