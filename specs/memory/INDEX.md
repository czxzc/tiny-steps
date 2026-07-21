# Memory 索引

自学习闭环：N5 写入经验，N2 进入新 feature 时按 tags/钩子检索注入。

- [鉴权基座 protectedProcedure 已就绪](auth-protected-procedure.md) — 业务 router 直接用 protectedProcedure + userId 归属校验 | tags: auth,trpc,protectedProcedure,鉴权,session
- [跨源 httpOnly cookie 路由守卫](auth-cross-origin-cookie-guard.md) — web/api 分源，守卫走 clientLoader，root 已全局兜底 | tags: auth,react-router,ssr,cookie,cors,路由守卫
- [本地环境 Postgres/pnpm/better-auth 生成流程](env-postgres-and-install.md) — brew postgres 起法、rolldown 绑定坑、schema 生成+migrate | tags: 环境,postgres,pnpm,rolldown,drizzle,migration
- [仓库基线未过 Biome](repo-baseline-not-biome-clean.md) — 别全仓 check（QA 也会触发），按改动文件精准 lint 并还原无关格式化 | tags: biome,lint,格式化,scope,git
- [Playwright E2E 已接入](e2e-playwright-setup.md) — apps/web/e2e 串行跑，QA 复用；注意 CORS 端口一致 | tags: 测试,playwright,e2e,qa,端口,cors
- [宝宝档案就绪](baby-profile-conventions.md) — babies 表/月龄工具/当前宝宝 store，业务 feature 直接复用；Vitest 已接入 | tags: baby,月龄,age,current-baby,store,vitest,归属
- [存储 key 归属防 IDOR](storage-key-ownership.md) — storage key 服务端按用户生成，别信前端；feature 3 上传须校验归属 | tags: 安全,idor,storage,avatar,media-upload,feature3
- [媒体上传就绪](media-upload-conventions.md) — MediaUploader 组件 + media procedures，feature4/2.T-005 复用；含清理/CORS 待办 | tags: media,upload,s3,avatar,发布页,feature4
- [成长指标与疫苗就绪](metrics-vaccine-ready.md) — metric.latest/vaccine.upcoming 供首页 feature 8；并行 subagent 构建经验 | tags: metric,vaccine,recharts,首页,feature8,并行
- [成长记录就绪](growth-record-ready.md) — record CRUD + media 关联 + listRecordsByBaby，供时间轴 feature5/首页 feature8 | tags: record,timeline,feature5,feature8,media关联,milestone
- [项目状态](project-status.md) — 8 feature 完成度 + 唯一遗留 2.T-005 头像 + 清理待办 | tags: 进度,dashboard,feature8,头像,收尾
