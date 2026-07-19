---
description: 前端规范——React Router 7 + TailwindCSS + shadcn/ui
globs: apps/web/**, packages/ui/**
---

# 前端

## 路由（React Router 7 framework mode）

- 路由采用**文件路由**，位于 `apps/web/src/routes/`，配置见 `src/routes.ts` 与 `react-router.config.ts`。
- 命名约定：`_index.tsx`（首页）、`baby.new.tsx`（嵌套/静态段用 `.` 分隔）、`record.$id.tsx`（`$id` 为动态参数）。
- 数据加载用 loader/action + tRPC，配合 TanStack Query 缓存。
- `routeTree.gen.ts` 为生成文件，勿手改。

## 组件

- 页面级/业务组件放 `apps/web/src/components/`（kebab-case 文件名，如 `bottom-nav.tsx`、`header.tsx`）。
- **通用 UI 基础组件复用 `@tiny-steps/ui`**（shadcn/ui primitives），不要在 web 内重复造 button/card/input 等。
  - 导入方式：`import { Button } from "@tiny-steps/ui/components/button";`
  - 新增共享 primitive：项目根运行 `npx shadcn@latest add <name> -c packages/ui`。
  - 仅 app 私有的 block 才在 `apps/web` 内用 shadcn CLI 添加。

## 样式

- TailwindCSS 4，设计 token 与全局样式在 `packages/ui/src/styles/globals.css`。
- 类名交由 Biome `useSortedClasses` 自动排序；条件类名用 `cn`。
- 这是**移动端优先**的 Web App（底部导航 `bottom-nav`），布局按手机视口优先设计。

## 数据获取

- 通过 `@trpc/tanstack-react-query` 调用后端，端到端类型来自 `@tiny-steps/api`。
- 主题切换用 `next-themes` + `theme-provider.tsx` / `mode-toggle.tsx`。
- Toast 用 `sonner`，图标用 `lucide-react`。
