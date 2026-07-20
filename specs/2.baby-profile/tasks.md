# baby-profile — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/2.baby-profile/

## 任务列表

### 功能 1: 数据与计算

- [x] T-001: 定义 `babies` schema（含 userId 外键、索引）并 generate + migrate ~15min
- [x] T-002: 月龄计算工具 `calcAge`/`formatAge`（三种格式 + 早于出生日期错误标志），含单测 ~30min

### 功能 2: 档案接口

- [x] T-003: baby CRUD procedures（list/get/create/update/delete，归属校验，返回派生 age） ~30min

### 功能 3: 档案页面

- [x] T-004: 创建/编辑宝宝页（baby.new）表单联动与 zod 校验 ~30min
- [ ] T-005: 头像上传联动（选择器 + 预览，写入 `avatarStorageKey`）+ 让 `baby.get/list` 复用 storage 附加派生 `avatarUrl` ~15min
- [x] T-006: 当前宝宝 store（localStorage + context）+ 多宝宝切换 UI ~30min
- [x] T-007: 编辑档案入口 + 删除二次确认 + 验证改生日后月龄展示同步 ~30min

## 依赖关系

- T-003 依赖 T-001、T-002
- T-004 依赖 T-003
- T-005 依赖 T-004、跨 feature：`2.T-005 依赖 3.T-002`（storage 基座，用于签发头像 URL）与 `3.T-005`（媒体上传组件）
- 说明：核心 CRUD（T-003）早于 feature 3，返回原始 `avatarStorageKey`、不签发 `avatarUrl`；头像 URL 签发随 T-005 在 feature 3 就绪后补上
- T-006 依赖 T-003
- T-007 依赖 T-004、T-006
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）

## 风险点

- 删除宝宝时其名下成长记录/指标/疫苗/媒体的处理策略（级联删除 vs 软删）需在 T-003 明确；本期采用外键 `onDelete: cascade`，删除前二次确认提示会一并删除相关记录。
- 月龄「整月」计算的边界（如 30/31 天月份、闰年）需单测覆盖。
