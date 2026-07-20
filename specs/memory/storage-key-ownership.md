---
title: 对象存储 key 不可由客户端任意写入——服务端按用户归属生成（防 IDOR）
feature: baby-profile
type: pitfall
tags: [安全, idor, 存储, storage, avatar, media-upload, feature3]
date: 2026-07-20
---

**问题/场景**：feature 2 的 `babies.avatarStorageKey` 起初放进了 create/update 的 zod 输入，允许客户端直接写任意存储 key。Codex review 指出：一旦 feature 3 按该 key 签发访问 URL，用户就能把**别人的对象 key** 写进自己记录并读取（IDOR / 越权读取）。

**解法/结论**：
- feature 2 已把 `avatarStorageKey` **移出客户端可写字段**（不在 `babyFields` 里），核心 CRUD 不接受它、也不签 URL；列仍保留（nullable）。
- 待 feature 3（media-upload）落地 `2.T-005` 时：storage key **只能由服务端上传流程生成**，带用户前缀/归属记录，签发访问 URL 前必须校验该 key 属于当前用户。

**如何应用**：feature 3 设计上传接口时，返回的 storage key 要么由服务端生成并记录归属（media 表带 userId），要么在写入 baby/记录前校验 key 的归属；**永远不要信任前端传来的 storage key/URL 直接存或签发**。参见 [[baby-profile-conventions]] 里 avatarStorageKey 的说明与 [[auth-protected-procedure]] 的归属校验原则。
