---
description: 密钥处理、环境变量与敏感数据约定
---

# 安全

## 密钥与环境变量

- **禁止硬编码任何密钥**（数据库连接串、API key、token）到源码或提交历史。
- 环境变量统一经 `@tiny-steps/env` 包做类型安全校验后使用（如 `env.DATABASE_URL`），不要散落 `process.env` 直接读取。
- `.env`、`.env*.local` 已被 `.gitignore` 忽略，勿提交；新增敏感文件先确认在忽略列表内。
- 服务端环境变量走 `@tiny-steps/env/server`，不要把服务端密钥暴露到前端 bundle。

## 数据与接口

- 这是育儿应用，涉及**儿童照片、出生日期、成长健康数据等隐私信息**——按最小化原则采集与返回，接口只返回当前用户有权访问的宝宝数据。
- 每个 tRPC procedure 需做**鉴权与归属校验**（已接入 better-auth，`context` 注入 `session`/`user`，业务接口一律用 `protectedProcedure` 并校验用户对 baby/记录的所有权）。
- 用户输入一律用 zod 校验（procedure input schema），不要信任前端传入的 id 直接查询。

## 上传与存储

- 媒体上传（照片/视频）需校验文件类型与大小；存储 URL 不要泄露其他用户资源路径。

## 依赖

- 使用 pnpm catalog 统一版本；引入新依赖前评估必要性与维护状态。
