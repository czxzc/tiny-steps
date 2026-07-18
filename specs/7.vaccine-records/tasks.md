# vaccine-records — 任务清单

## 任务版本

| 日期 | 版本 | 说明 |
| ---- | ---- | ---- |
| 2026-07-18 | v1 | 初始任务 |

## 项目信息

- 项目名: tiny-steps
- 架构类型: Turborepo monorepo（Better-T-Stack）
- specs 路径: specs/7.vaccine-records/

## 任务列表

### 功能 1: 数据与接口

- [ ] T-001: 定义 `vaccine_records` schema（含索引、字段）并 generate + migrate ~15min
- [ ] T-002: vaccine CRUD procedures（list 已接种排序 + create/update/delete，归属校验，派生月龄，日期校验） ~30min
- [ ] T-003: `upcoming` 待接种查询（nextDate≥today 升序 + 距今天数） ~15min

### 功能 2: 疫苗页面

- [ ] T-004: 疫苗记录页（vaccines）已接种/待接种 Tab + 列表卡片渲染 ~30min
- [ ] T-005: 新增/编辑疫苗弹窗表单 + 删除二次确认 ~30min

## 依赖关系

- T-002 依赖 T-001、`2.T-002`（月龄工具）
- T-003 依赖 T-002
- T-004 依赖 T-002、T-003、`2.T-006`（当前宝宝）
- T-005 依赖 T-002、T-004
- 所有 procedure 依赖 `1.T-003`（protectedProcedure）

## 风险点

- `nextDate` 为可选，待接种列表可能为空，需空状态；时区导致「today」边界需用日期（非 datetime）比较。
