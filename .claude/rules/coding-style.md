---
description: 命名、缩进、import 与格式规范，以 Biome 配置为准
---

# 编码风格

统一由 **Biome** 强制执行（见根目录 `biome.json`）。提交前运行 `pnpm run check` 自动修复。

## 格式化

- **缩进使用 Tab**（`indentStyle: "tab"`），不要用空格缩进。
- **字符串使用双引号**（`quoteStyle: "double"`）。
- import 自动整理（`organizeImports: on`）——不要手动排序，交给 Biome。
- Tailwind 类名会被自动排序（`useSortedClasses`），`cn`/`clsx`/`cva` 内的类名同样生效。

## 命名与语言约定

- TypeScript 全量 ESM，文件与模块使用具名导出优先。
- 组件文件用 kebab-case（如 `bottom-nav.tsx`、`mode-toggle.tsx`）。
- React 组件名用 PascalCase，hook 用 `useXxx`。
- 优先 `type` 别名描述数据结构（与 tRPC/Drizzle 推断类型协作）。

## Lint 强约束（style 规则，均为 error）

- 禁止重新赋值函数参数（`noParameterAssign`）。
- 常量断言用 `as const`（`useAsConstAssertion`）。
- 默认参数放最后（`useDefaultParameterLast`）。
- enum 必须显式初始化（`useEnumInitializers`）。
- 自闭合元素（`useSelfClosingElements`）。
- 单变量声明（`useSingleVarDeclarator`）。
- 不写可推断类型注解（`noInferrableTypes`）。
- 不写无用的 `else`（`noUselessElse`）。

## 生成文件

`apps/web/src/routeTree.gen.ts` 为生成文件，已被 gitignore 与 Biome 忽略，勿手改。
