# Memory 索引

自学习闭环：N5 写入经验，N2 进入新 feature 时按 tags/钩子检索注入。

- [鉴权基座 protectedProcedure 已就绪](auth-protected-procedure.md) — 业务 router 直接用 protectedProcedure + userId 归属校验 | tags: auth,trpc,protectedProcedure,鉴权,session
- [跨源 httpOnly cookie 路由守卫](auth-cross-origin-cookie-guard.md) — web/api 分源，守卫走 clientLoader，root 已全局兜底 | tags: auth,react-router,ssr,cookie,cors,路由守卫
- [本地环境 Postgres/pnpm/better-auth 生成流程](env-postgres-and-install.md) — brew postgres 起法、rolldown 绑定坑、schema 生成+migrate | tags: 环境,postgres,pnpm,rolldown,drizzle,migration
- [仓库基线未过 Biome](repo-baseline-not-biome-clean.md) — 别全仓 check（QA 也会触发），按改动文件精准 lint 并还原无关格式化 | tags: biome,lint,格式化,scope,git
- [Playwright E2E 已接入](e2e-playwright-setup.md) — apps/web/e2e 串行跑，QA 复用；注意 CORS 端口一致 | tags: 测试,playwright,e2e,qa,端口,cors
