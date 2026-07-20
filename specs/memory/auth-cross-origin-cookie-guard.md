---
title: 跨源 httpOnly session cookie → 前端守卫必须走 clientLoader，不能用 web 端 server loader
feature: auth-account
type: decision
tags: [auth, react-router, ssr, cookie, cors, 路由守卫, better-auth]
date: 2026-07-19
---

**问题/场景**：Codex review 建议用服务端 loader 做路由守卫以避免首屏泄露。但本项目 web(:5173) 与 api(:3000) 分离部署。

**解法/结论**：session cookie 是 httpOnly 且属于 **API 源(:3000)**，web 的 SSR server(:5173) 是不同源，**根本读不到该 cookie**——因此 web 端 server loader 无法做鉴权。正确做法：
- `apps/web/src/root.tsx` 用 `clientLoader`（带 `credentials: "include"` 的 `authClient.getSession()` 跨源请求 :3000）做重定向守卫；配 `clientLoader.hydrate = true` + `HydrateFallback`，首屏在守卫解析前只渲染 spinner，避免受保护页壳闪现。
- 真正的数据边界是**服务端 `protectedProcedure`**（未登录 tRPC 请求 401），Codex 也确认其鉴权正确。

**复用方式**：feature 2-8 新增受保护页面无需各自加守卫——root 的 clientLoader 已全局兜底（公开路径白名单 `PUBLIC_PATHS`，新增公开页在此登记）。前端敏感数据一律经 tRPC 取，不要放进无鉴权的公开 loader。参见 [[auth-protected-procedure]]。
