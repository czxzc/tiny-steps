import { defineConfig, devices } from "@playwright/test";

/**
 * E2E 配置：默认对本地已启动的 web dev server 跑测试。
 * - 入口地址用 WEB_BASE_URL 覆盖（默认 http://localhost:5173，与 apps/server/.env 的 CORS_ORIGIN 保持一致）。
 * - 前置条件：web(:5173) 与 server(:3000) 均在运行，且 CORS_ORIGIN 与实际 web 端口一致。
 */
export default defineConfig({
	testDir: "./e2e",
	// 串行、单 worker：auth 用例存在文件内顺序依赖（先注册账号，后续登录用例复用该账号），
	// 且共享 QA_EMAIL 由模块加载时的时间戳生成，并行会导致各 worker 账号不一致。
	fullyParallel: false,
	workers: 1,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: "list",
	use: {
		baseURL: process.env.WEB_BASE_URL ?? "http://localhost:5173",
		trace: "on-first-retry",
	},
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},
	],
});
