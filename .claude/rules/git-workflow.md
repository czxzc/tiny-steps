---
description: 分支、commit 与 PR 规范
---

# Git 工作流

## Commit 规范

- 采用 **Conventional Commits**：`type: 简述`（现有历史如 `feat: implement app core features ...`）。
- 常用 type：`feat`（功能）、`fix`（修复）、`refactor`、`docs`、`chore`、`test`、`style`。
- 描述用祈使句、聚焦「做了什么」；一次提交只做一件相对内聚的事。
- 提交前确保 `pnpm run check` 与 `pnpm run check-types` 通过。

## 分支

- 主分支：`main`（当前开发分支 `master`）。
- 功能分支从主分支切出，命名建议 `feat/xxx`、`fix/xxx`，与 `specs/` 下模块编号可对应（如 `feat/2-baby-profile`）。
- 不要直接向主分支推送大改动，通过 PR 合并。

## 规格驱动

- 本项目采用规格先行：功能在 `specs/<n>.<模块>/` 下有 `requirements.md`、`design.md`、`tasks.md`。开发对应功能时先对齐规格，再实现。

## PR

- PR 描述说明变更动机、涉及模块（web/server/api/db/ui）、以及是否有 schema/migration 变更。
- 涉及数据库 schema 变更的 PR 必须附带对应 migration，并在描述中标注。
