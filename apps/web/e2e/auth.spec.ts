/**
 * E2E tests for feature 1: auth-account
 *
 * Covers AC-001, AC-002, AC-004, AC-005 from specs/1.auth-account/requirements.md
 * AC-003 (tRPC UNAUTHORIZED) is verified separately via curl / backend unit tests.
 *
 * Prerequisites:
 *   - Server running on http://localhost:3000
 *   - Web running on http://localhost:5174 (adjust BASE if port differs)
 *   - CORS_ORIGIN in apps/server/.env must match the actual web port
 *
 * NOTE: The server CORS_ORIGIN must match the actual web dev-server port.
 * If Vite bumps to an alternate port (e.g. 5174 instead of 5173) because the
 * configured port is taken, auth calls will fail with "Failed to fetch".
 */
import { expect, type Page, test } from "@playwright/test";

const BASE = process.env.WEB_BASE_URL ?? "http://localhost:5173";
const TIMESTAMP = Date.now();
const QA_EMAIL = `qa+${TIMESTAMP}@example.com`;
const QA_PASSWORD = "qatest123";
const QA_NAME = "QA测试用户";

async function waitForAuthRedirect(page: Page, expectedUrl: string) {
	await page.waitForURL(expectedUrl, { timeout: 12000 });
}

// ─── AC-004: Route Guard ─────────────────────────────────────────────────────

test.describe("AC-004: unauthenticated redirect to /login", () => {
	test("visiting / without session redirects to /login", async ({ page }) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/`, { waitUntil: "commit" });
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);
	});

	test("visiting /timeline without session redirects to /login", async ({
		page,
	}) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/timeline`, { waitUntil: "commit" });
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);
	});

	test("visiting /profile without session redirects to /login", async ({
		page,
	}) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/profile`, { waitUntil: "commit" });
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);
	});
});

// ─── AC-005: Form Validation — /login ────────────────────────────────────────

test.describe("AC-005: Form validation on /login", () => {
	test.beforeEach(async ({ page }) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/login`);
		await page.waitForSelector("form", { timeout: 8000 });
	});

	test("shows email error for invalid email address", async ({ page }) => {
		await page.fill('input[type="email"]', "not-an-email");
		await page.fill('input[type="password"]', "somepassword");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/login`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "请输入有效的邮箱地址" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("shows password error for password shorter than 8 chars", async ({
		page,
	}) => {
		await page.fill('input[type="email"]', "valid@example.com");
		await page.fill('input[type="password"]', "short");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/login`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "密码至少 8 位" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("shows both errors when email and password are both invalid", async ({
		page,
	}) => {
		await page.fill('input[type="email"]', "bad");
		await page.fill('input[type="password"]', "1");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/login`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "请输入有效的邮箱地址" })
				.first(),
		).toBeVisible({ timeout: 3000 });
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "密码至少 8 位" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("does NOT submit a network request when validation fails", async ({
		page,
	}) => {
		const authRequests: string[] = [];
		page.on("request", (req) => {
			if (req.url().includes("/api/auth") || req.url().includes("/trpc")) {
				authRequests.push(req.url());
			}
		});
		await page.fill('input[type="email"]', "not-an-email");
		await page.fill('input[type="password"]', "short");
		await page.click('button[type="submit"]');
		await page.waitForTimeout(500);
		expect(authRequests.length).toBe(0);
	});
});

// ─── AC-005: Form Validation — /register ─────────────────────────────────────

test.describe("AC-005: Form validation on /register", () => {
	test.beforeEach(async ({ page }) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/register`);
		await page.waitForSelector("form", { timeout: 8000 });
	});

	test("shows email error for invalid email on register", async ({ page }) => {
		await page.fill('input[id="name"]', "Test User");
		await page.fill('input[type="email"]', "invalidemail");
		await page.fill('input[type="password"]', "password123");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/register`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "请输入有效的邮箱地址" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("shows password error for password shorter than 8 chars on register", async ({
		page,
	}) => {
		await page.fill('input[id="name"]', "Test User");
		await page.fill('input[type="email"]', "valid@example.com");
		await page.fill('input[type="password"]', "1234");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/register`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "密码至少 8 位" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("shows name error when name is empty", async ({ page }) => {
		await page.fill('input[id="name"]', "");
		await page.fill('input[type="email"]', "valid@example.com");
		await page.fill('input[type="password"]', "password123");
		await page.click('button[type="submit"]');
		expect(page.url()).toBe(`${BASE}/register`);
		await expect(
			page
				.locator("p.text-destructive")
				.filter({ hasText: "请输入昵称" })
				.first(),
		).toBeVisible({ timeout: 3000 });
	});

	test("does NOT send network request when register validation fails", async ({
		page,
	}) => {
		const authRequests: string[] = [];
		page.on("request", (req) => {
			if (req.url().includes("/api/auth") || req.url().includes("/trpc")) {
				authRequests.push(req.url());
			}
		});
		await page.fill('input[id="name"]', "");
		await page.fill('input[type="email"]', "bad");
		await page.fill('input[type="password"]', "1");
		await page.click('button[type="submit"]');
		await page.waitForTimeout(500);
		expect(authRequests.length).toBe(0);
	});
});

// ─── AC-001: Register → auto-login → redirect to / ───────────────────────────

test.describe("AC-001: Register with new email → auto-login → redirect to /", () => {
	test("successful register redirects to home page", async ({ page }) => {
		await page.context().clearCookies();
		await page.goto(`${BASE}/register`);
		await page.waitForSelector("form", { timeout: 8000 });

		await page.fill('input[id="name"]', QA_NAME);
		await page.fill('input[type="email"]', QA_EMAIL);
		await page.fill('input[type="password"]', QA_PASSWORD);

		const [response] = await Promise.all([
			page.waitForResponse((resp) => resp.url().includes("/api/auth/sign-up"), {
				timeout: 10000,
			}),
			page.click('button[type="submit"]'),
		]);

		expect(response.status()).toBe(200);
		await waitForAuthRedirect(page, `${BASE}/`);
		expect(page.url()).toBe(`${BASE}/`);
	});
});

// ─── AC-002: Logged-in user on /login is redirected to / ─────────────────────

test.describe("AC-002: Authenticated user visiting /login redirects to home", () => {
	test("logged-in user on /login is redirected to /", async ({ page }) => {
		await page.context().clearCookies();

		// Sign in to establish a session cookie in the browser context
		await page.goto(`${BASE}/login`);
		await page.waitForSelector("form", { timeout: 8000 });
		await page.fill('input[type="email"]', QA_EMAIL);
		await page.fill('input[type="password"]', QA_PASSWORD);
		await page.click('button[type="submit"]');
		await waitForAuthRedirect(page, `${BASE}/`);

		// Now navigate back to /login while already authenticated
		await page.goto(`${BASE}/login`, { waitUntil: "commit" });
		// Root clientLoader should detect session and redirect to /
		await waitForAuthRedirect(page, `${BASE}/`);
		expect(page.url()).toBe(`${BASE}/`);
	});
});

// ─── AC-004 + AC-002 combined: sign-out then protected page → /login ─────────

test.describe("AC-004 + AC-002: After clearing session, protected page redirects", () => {
	test("clearing cookies then visiting / redirects to /login", async ({
		page,
	}) => {
		// Start in logged-in state (via login page)
		await page.context().clearCookies();
		await page.goto(`${BASE}/login`);
		await page.waitForSelector("form", { timeout: 8000 });
		await page.fill('input[type="email"]', QA_EMAIL);
		await page.fill('input[type="password"]', QA_PASSWORD);
		await page.click('button[type="submit"]');
		await waitForAuthRedirect(page, `${BASE}/`);

		// Clear cookies (simulates sign-out / expiry)
		await page.context().clearCookies();

		// Access protected page — should be redirected to /login
		await page.goto(`${BASE}/`, { waitUntil: "commit" });
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);
	});
});

// ─── F-003: Logout button on /profile clears session ─────────────────────────

test.describe("F-003: Logout button signs out and redirects to /login", () => {
	test("confirming 退出登录 clears session and blocks protected routes", async ({
		page,
	}) => {
		// Sign in
		await page.context().clearCookies();
		await page.goto(`${BASE}/login`);
		await page.waitForSelector("form", { timeout: 8000 });
		await page.fill('input[type="email"]', QA_EMAIL);
		await page.fill('input[type="password"]', QA_PASSWORD);
		await page.click('button[type="submit"]');
		await waitForAuthRedirect(page, `${BASE}/`);

		// Open profile and trigger logout dialog
		await page.goto(`${BASE}/profile`);
		await page.getByRole("button", { name: "退出登录" }).click();
		// Confirm in the dialog (second 退出登录 button)
		await page
			.locator("button")
			.filter({ hasText: /^退出登录$|^退出中/ })
			.last()
			.click();

		// Redirected to /login after sign-out
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);

		// Session is gone: protected route bounces back to /login
		await page.goto(`${BASE}/`, { waitUntil: "commit" });
		await waitForAuthRedirect(page, `${BASE}/login`);
		expect(page.url()).toBe(`${BASE}/login`);
	});
});
