# growth-timeline — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/5.growth-timeline/

## 任务列表

### 功能 1: 时间轴接口

- [x] T-001: `record.timeline` 查询 procedure（倒序 + 游标分页 + 归属校验 + 缩略图批量签名） ~30min
- [x] T-002: 筛选逻辑切片（all/milestone/photo/video/journal 的查询条件与 join） ~15min

### 功能 2: 时间轴页面

- [x] T-003: 时间轴页（timeline）卡片列表渲染（日期/月龄/缩略图/摘要/标签） ~30min
- [x] T-004: 月龄分组渲染（前端按 ageMonths 合并分组头） ~15min
- [x] T-005: 重要时刻高亮（coral 边框 + 星标）+ 时间轴连接点样式 ~15min
- [x] T-006: 筛选 tab 联动 + useInfiniteQuery 触底加载 + 空状态 ~30min

## 依赖关系

- T-001 依赖 `4.T-001`（记录表）、`4.T-002`（记录数据）、`3.T-004`（访问 URL）
- T-002 依赖 T-001
- T-003 依赖 T-001、`2.T-006`（当前宝宝）
- T-004、T-005 依赖 T-003
- T-006 依赖 T-003、T-002
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）

## 风险点

- 游标分页与筛选切换时需正确重置 cursor，避免串页。
- 分组头在无限滚动追加时的去重（同一月龄组跨页续接不重复渲染组头）。
