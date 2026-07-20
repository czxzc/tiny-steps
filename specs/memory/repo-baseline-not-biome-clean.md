---
title: 仓库基线未经 Biome 格式化——别全仓 pnpm run check，按改动文件精准 lint
feature: auth-account
type: pitfall
tags: [biome, lint, 格式化, scope, git]
date: 2026-07-19
---

**问题/场景**：feature 1 结束跑 `pnpm run check`（全仓 biome --write），一次性重排了 75 个既有骨架文件，并冒出 38 个既有 lint error（`.react-router/types` 生成文件、`baby.new.tsx`/`_index.tsx` 的 a11y/useButtonType、`packages/ui/label.tsx` 等），与本 feature 无关，污染 diff。

**解法/结论**：初始提交(99ec7b4)的代码是 2 空格缩进、未过 Biome（biome.json 要求 tab）。全仓 check 会把无关文件全改一遍。做法：只对**本 task 改动的文件**跑 `pnpm exec biome check --write <files>`，把无关的格式化改动 `git checkout HEAD -- <files>` 还原，保持 feature diff 聚焦。

**注意**：`yd-qa-engineer` subagent 也会跑 `pnpm run check`，会再次触发全仓重排——每次 QA 后都要重新还原一遍无关文件。**主流程只对改动文件跑 `pnpm exec biome check --write <files>`，不要跑全仓 `pnpm run check`。**

**复用方式**：每个 feature 结束时，`git status --short` 找出被 biome 顺手改的无关文件并还原；只保留本 feature 真正涉及的文件。既有骨架页面（routes/*.tsx、packages/ui/*）的 lint 债留给对应 feature 或专门的 chore 处理，不要塞进业务 feature。生成文件 `.react-router/types`、`routeTree.gen.ts` 不该被 lint（biome ignore 配置有缺口，暂不动 biome.json）。
