# growth-record — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/4.growth-record/

## 任务列表

### 功能 1: 数据与接口

- [x] T-001: 定义 `growth_records` schema（tags、isMilestone、索引）并 generate + migrate ~15min
- [x] T-002: record CRUD procedures（create/update/delete/get，归属校验，返回派生月龄+访问URL）+ `media.attachToRecord` procedure（校验 recordId 与 mediaIds 归属，回填 media.recordId） ~30min
- [x] T-003: 发布校验切片（recordDate≥birthday、content≤2000、媒体或文字至少一非空、重要时刻名必填） ~15min

### 功能 2: 发布与编辑页

- [x] T-004: 发布记录页（record.new）：日期/日记字数/标签多选/提交联动 ~30min
- [x] T-005: 发布页媒体上传区联动（复用媒体组件，收集 mediaIds） ~30min
- [x] T-006: 重要时刻选择（预设事件常量 + 自定义名称）联动 ~15min
- [x] T-007: 记录详情页（record.$id）展示 + 编辑 + 删除二次确认 ~30min

## 依赖关系

- T-002 依赖 T-001、`2.T-002`（月龄工具）
- T-003 依赖 T-002
- T-004 依赖 T-002、`2.T-006`（当前宝宝 store）
- T-005 依赖 T-004、T-002（本 feature 的 `media.attachToRecord`）、跨 feature：`4.T-005 依赖 3.T-005`（媒体上传组件）
- T-006 依赖 T-004
- T-007 依赖 T-002、T-004
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）

## 风险点

- 「先传媒体后建记录」的孤儿媒体（用户上传后未发布）需清理策略；本期允许残留，后续加定时清理。
- 编辑时媒体的增删关联需正确 diff（新增 attach、移除 detach/删除）。
