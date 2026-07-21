---
title: 成长指标与疫苗就绪（feature 6/7）——首页 feature 8 可直接消费
feature: growth-metrics + vaccine-records
type: reusable
tags: [metric, vaccine, recharts, 首页, feature8, home-dashboard, 并行]
date: 2026-07-21
---

**问题/场景**：feature 8（首页 home-dashboard）要聚合展示最近成长指标、疫苗等；feature 6/7 已提供接口。

**解法/结论**：
- **成长指标**（`packages/api/src/routers/metric.ts`）：`metric.list({babyId, range, today?})`（range `0-6|6-12|12-24|all`，月龄区间 compute-on-read 过滤）、`metric.latest({babyId})`（最近一条，供首页最近身高体重卡）、`create/update/delete`。create 同日已有记录且未 `force` 返回 `{needsConfirm:true}`（设计允许确认后保留多条，非去重）。日期严格校验：≥出生、≤今天（客户端 today）。DTO 附 `age`/`ageMonths`/`ageDays`。前端页 `routes/growth.tsx` + `components/growth-chart.tsx`（recharts 3，sage/coral 双曲线）。
- **疫苗**（`packages/api/src/routers/vaccine.ts`）：`vaccine.list({babyId})`（已接种 desc）、`vaccine.upcoming({babyId, today?})`（nextDate≥today asc + `daysUntil`，供首页待接种提醒）、`create/update/delete`。校验：接种日 ≥出生且 ≤今天，nextDate ≥接种日。前端页 `routes/vaccines.tsx` + `vaccine-form-dialog`/`vaccine-delete-dialog`。
- **表**：`growth_metrics`、`vaccine_records`（均 babyId→babies cascade，migration 0003）。查询在 `packages/db/src/queries/{metric,vaccine}.ts`，全部 userId 归属过滤。

**复用方式**：feature 8 首页调 `metric.latest` + `vaccine.upcoming` + `baby` 聚合；都传 `localTodayISO()` 的 today。参见 [[baby-profile-conventions]]（age 工具 / current-baby store）。

**并行开发经验（decision）**：feature 6/7 用两个全栈 subagent **并行**构建。关键：**Queen 先把会冲突的共享文件全部预置好**——两表 schema、单个合并 migration（避免 0003 编号碰撞）、barrel re-export、`routers/index.ts` 里注册**空占位 router**、装 recharts；两个 subagent 只碰各自不重叠的 3-5 个 domain 文件（queries/router/page/dialog），禁改共享文件。结果：集成 typecheck 零冲突。教训：并行 subagent 各自的全量 typecheck 会看到对方半成品（假报错），**最终类型/审查由 Queen 收口**。
