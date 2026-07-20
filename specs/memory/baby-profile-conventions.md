---
title: 宝宝档案就绪——babies 表 / 月龄工具 / 当前宝宝 store，业务 feature 直接复用
feature: baby-profile
type: reusable
tags: [baby, babies, 月龄, age, current-baby, store, vitest, 归属]
date: 2026-07-20
---

**问题/场景**：feature 4（成长记录）、5（时间轴）、6（成长指标）、7（疫苗）、8（首页）都归属于某个宝宝，且要展示月龄。

**解法/结论**：
- **babies 表**：`packages/db/src/schema/baby.ts`（`id` uuid、`userId`→user.id `onDelete:cascade`、`name/gender/birthday(date)/birthTime/avatarStorageKey/birthHeight/birthWeight`，索引 userId）。业务表加 `babyId`→babies.id 外键即可，删除宝宝会级联删其名下记录。
- **月龄工具**：`packages/api/src/lib/age.ts` 的 `calcAge(birthday, at?)` / `formatAge(birthday, at?)`（三格式：`full`=Y岁M个月D天、`dayOfLife`=出生第N天、`months`=M月龄）。compute-on-read，改生日展示自动更新。事件在读取时算月龄就传 `at=事件日期`。有单测 `age.test.ts`（含闰年/借位边界）。**只在服务端用**（在 procedure 里算好月龄字段返回给前端），别让 web 直接 import `@tiny-steps/api`（会把服务端代码打进前端包）。
- **查询层**：查询函数收敛在 `packages/db/src/queries/*.ts`（如 `baby.ts` 的 listBabies/getBabyById/insertBaby/…），router 只调用、不写 ORM 细节。每个查询带 `where userId/babyId = 归属` 过滤。
- **当前宝宝 store**：`apps/web/src/lib/current-baby.tsx` 的 `useCurrentBaby()` → `{ babies, currentBabyId, currentBaby, setCurrentBaby, isLoading }`（localStorage 持久化，已在 root 全局挂 Provider，public 路径不拉取）。前端任何"当前宝宝"数据用它，别再各自存。
- **单测框架**：`packages/api` 已接入 **Vitest**（`pnpm -F @tiny-steps/api test`）。纯逻辑（成长指标计算等）就近写 `*.test.ts`。

**复用方式**：新业务 procedure 用 `protectedProcedure` + `babyId` 归属校验（参见 [[auth-protected-procedure]]）；前端页面用 `useCurrentBaby()` 拿 `currentBabyId` 传给接口。头像 URL 签发见 [[storage-key-ownership]]（feature 3）。
