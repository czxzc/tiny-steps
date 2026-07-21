# growth-metrics — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/6.growth-metrics/

## 任务列表

### 功能 1: 数据与接口

- [x] T-001: 定义 `growth_metrics` schema（height/weight/measureDate、索引、至少一非空）并 generate + migrate ~15min
- [x] T-002: metric CRUD procedures（list 按 range 筛选 + create/update/delete + latest，归属校验，返回派生月龄） ~30min
- [x] T-003: 同日重复检测（create 的 force 标志 + 数值范围/日期校验切片） ~15min

### 功能 2: 指标页面与图表

- [x] T-004: 成长指标页（growth）布局：最近记录 + 月龄范围 tab + 历史列表 ~30min
- [x] T-005: 身高曲线图表（recharts LineChart，sage 线，tooltip 数值，横轴月龄/日期切换） ~30min
- [x] T-006: 体重曲线图表（coral 线，复用图表配置） ~15min
- [x] T-007: 新增/编辑弹窗 + 同日确认（覆盖/保留）+ 删除二次确认 ~30min

## 依赖关系

- T-002 依赖 T-001、`2.T-002`（月龄工具）
- T-003 依赖 T-002
- T-004 依赖 T-002、`2.T-006`（当前宝宝）
- T-005 依赖 T-004（需先装 recharts）
- T-006 依赖 T-005
- T-007 依赖 T-002、T-004
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）

## 风险点

- recharts 需新增到 `apps/web` 依赖并确认与 React 19 兼容；不兼容则回退 visx/手写 SVG。
- 横轴按月龄时若测量点稀疏，需处理坐标间距与空档展示。
