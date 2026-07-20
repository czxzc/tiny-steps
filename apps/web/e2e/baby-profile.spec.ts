/**
 * E2E tests for feature 2: baby-profile
 *
 * Covers:
 *   AC-001 — Create baby profile
 *   AC-002 — Age display (three formats)
 *   AC-003 — Birthday change → age syncs (front-end side of edit flow)
 *   AC-004 — Multi-baby + switcher
 *   AC-005 — Delete with confirmation
 *   Form validation (T-004)
 *   Edit prefill (T-007)
 *
 * Prerequisites:
 *   - Web running on http://localhost:5174
 *   - Server running on http://localhost:3000
 *   - CORS_ORIGIN in apps/server/.env matches the web port
 *
 * Architecture note:
 *   All tests share a single registered account (EMAIL) created in the first
 *   test. Subsequent tests sign in via /login. Because each Playwright test
 *   gets a fresh browser context (new cookie jar), login is performed at the
 *   top of each test and we wait for the sign-in network response explicitly.
 *   workers:1 / fullyParallel:false is already set in playwright.config.ts so
 *   tests run in declaration order.
 */
import { expect, type Page, test } from "@playwright/test";

const BASE = process.env.WEB_BASE_URL ?? "http://localhost:5173";

// Unique account for this test run, separate from auth.spec.ts
const TS = Date.now();
const EMAIL = `qa2+${TS}@example.com`;
const PASSWORD = "qatest456";
const DISPLAY_NAME = "QA宝宝测试员";

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Register a brand-new account and wait for redirect to /.
 * Only needed once; all subsequent tests use login().
 */
async function registerAndLogin(page: Page): Promise<void> {
	await page.context().clearCookies();
	await page.goto(`${BASE}/register`, { waitUntil: "domcontentloaded" });
	await page.waitForSelector("form", { timeout: 12000 });
	await page.fill('input[id="name"]', DISPLAY_NAME);
	await page.fill('input[type="email"]', EMAIL);
	await page.fill('input[type="password"]', PASSWORD);
	const [resp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("/api/auth/sign-up"), {
			timeout: 20000,
		}),
		page.click('button[type="submit"]'),
	]);
	expect(resp.status(), `sign-up returned ${resp.status()}`).toBe(200);
	await page.waitForURL(`${BASE}/`, { timeout: 15000 });
}

/**
 * Sign in with the shared test account and wait for redirect to /.
 * Each test that needs an authenticated session calls this at the top.
 */
async function login(page: Page): Promise<void> {
	await page.context().clearCookies();
	await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
	await page.waitForSelector("form", { timeout: 12000 });
	await page.fill('input[type="email"]', EMAIL);
	await page.fill('input[type="password"]', PASSWORD);
	const [resp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("/api/auth/sign-in"), {
			timeout: 20000,
		}),
		page.click('button[type="submit"]'),
	]);
	expect(resp.status(), `sign-in returned ${resp.status()}`).toBe(200);
	await page.waitForURL(`${BASE}/`, { timeout: 15000 });
}

/**
 * Fill and submit the /baby/new form. Waits for the tRPC create call and
 * for redirect to / before returning.
 */
async function createBaby(
	page: Page,
	opts: {
		name: string;
		gender: "male" | "female" | "other";
		birthday: string; // YYYY-MM-DD
	},
): Promise<void> {
	await page.goto(`${BASE}/baby/new`, { waitUntil: "domcontentloaded" });
	await page.waitForSelector('input[id="name"]', { timeout: 8000 });

	await page.fill('input[id="name"]', opts.name);

	const genderText =
		opts.gender === "male"
			? "小王子"
			: opts.gender === "female"
				? "小公主"
				: "宝宝";
	await page.getByRole("button", { name: genderText }).click();

	await page.fill('input[id="birthday"]', opts.birthday);

	const [trpcResp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("baby.create"), {
			timeout: 20000,
		}),
		page.click('button[type="submit"]'),
	]);
	expect(trpcResp.status(), `baby.create returned ${trpcResp.status()}`).toBe(
		200,
	);
	await page.waitForURL(`${BASE}/profile`, { timeout: 10000 });
}

// ─── Tests ───────────────────────────────────────────────────────────────────

// Test 1: Register + create first baby (sets up the shared account)
test("AC-001 — register account and create first baby profile", async ({
	page,
}) => {
	await registerAndLogin(page);

	// After first registration there are no babies — profile shows empty state
	await page.goto(`${BASE}/profile`);
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });
	await expect(page.getByText("还没有宝宝档案")).toBeVisible({ timeout: 5000 });

	// Create first baby
	await createBaby(page, {
		name: "小明",
		gender: "male",
		birthday: "2024-01-15",
	});

	// After creation, redirected to /profile (renders the newly created baby)
	expect(page.url()).toBe(`${BASE}/profile`);
});

// Test 2: AC-002 — Age is displayed after baby creation
test("AC-002 — profile shows derived age in at least one format", async ({
	page,
}) => {
	await login(page);
	await page.goto(`${BASE}/profile`);
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });

	// Baby card should show the name
	await expect(page.getByRole("heading", { name: "小明" })).toBeVisible({
		timeout: 8000,
	});

	// The card should contain age text matching one of the formats:
	//   X岁M个月D天  |  出生第N天  |  M月龄
	const card = page
		.locator('[class*="rounded-2xl"]')
		.filter({ has: page.getByRole("heading", { name: "小明" }) })
		.first();
	const cardText = await card.textContent();
	console.log("CurrentBabyCard content:", cardText);

	const hasAgeText = /\d+月龄|\d+岁\d+个月|\d+天|出生第\d+天/.test(
		cardText ?? "",
	);
	expect(hasAgeText, `No age text found in card: "${cardText}"`).toBe(true);

	// BabySwitcher dropdown should also show age (months format: b.age.months)
	const switcherBtn = page.locator('button[aria-haspopup="listbox"]');
	await switcherBtn.click();
	// The dropdown list item for 小明 should appear
	const listItem = page.locator("ul li").filter({ hasText: "小明" }).first();
	await expect(listItem).toBeVisible({ timeout: 5000 });
	const itemText = await listItem.textContent();
	console.log("Switcher item text:", itemText);
	const itemHasAge = /\d+月龄|\d+岁\d+个月|\d+天|出生第\d+天/.test(
		itemText ?? "",
	);
	expect(itemHasAge, `No age text in switcher item: "${itemText}"`).toBe(true);

	// Close dropdown
	await page.keyboard.press("Escape");
});

// Test 3: AC-004 part 1 — Create second baby
test("AC-004 — create second baby profile", async ({ page }) => {
	await login(page);

	await createBaby(page, {
		name: "小红",
		gender: "female",
		birthday: "2023-06-20",
	});

	expect(page.url()).toBe(`${BASE}/profile`);
});

// Test 4: AC-004 part 2 — Multi-baby switcher + localStorage persistence
test("AC-004 — multi-baby switcher works; localStorage persists on reload", async ({
	page,
}) => {
	await login(page);
	await page.goto(`${BASE}/profile`);
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });

	const switcherBtn = page.locator('button[aria-haspopup="listbox"]');
	await expect(switcherBtn).toBeVisible({ timeout: 8000 });
	await switcherBtn.click();

	// Both babies should appear in the dropdown
	await expect(page.locator("ul li").filter({ hasText: "小明" })).toBeVisible({
		timeout: 5000,
	});
	await expect(page.locator("ul li").filter({ hasText: "小红" })).toBeVisible({
		timeout: 5000,
	});

	// Switch to 小明 by clicking the list item button
	await page
		.locator("ul li")
		.filter({ hasText: "小明" })
		.getByRole("button")
		.click();

	// Card should now show 小明
	await expect(page.getByRole("heading", { name: "小明" })).toBeVisible({
		timeout: 5000,
	});

	// localStorage should be set
	const stored = await page.evaluate(() =>
		localStorage.getItem("tiny-steps:current-baby"),
	);
	expect(stored, "localStorage key not set after switch").toBeTruthy();
	console.log("localStorage current-baby after switch:", stored);

	// Reload — selection must persist
	await page.reload({ waitUntil: "domcontentloaded" });
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });

	await expect(page.getByRole("heading", { name: "小明" })).toBeVisible({
		timeout: 8000,
	});

	const storedAfterReload = await page.evaluate(() =>
		localStorage.getItem("tiny-steps:current-baby"),
	);
	expect(storedAfterReload).toBe(stored);
	console.log("localStorage persists after reload:", storedAfterReload);
});

// Test 5: T-007 / AC-003 — Edit form prefills; birthday change updates age
test("T-007 / AC-003 — edit prefills data; birthday change updates age display", async ({
	page,
}) => {
	await login(page);
	await page.goto(`${BASE}/profile`);
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });

	// Ensure 小明 is current (it should be from previous test's localStorage, but
	// since each test has a fresh browser context, we must explicitly switch)
	const switcherBtn = page.locator('button[aria-haspopup="listbox"]');
	await switcherBtn.click();
	await page
		.locator("ul li")
		.filter({ hasText: "小明" })
		.getByRole("button")
		.click();
	await expect(page.getByRole("heading", { name: "小明" })).toBeVisible({
		timeout: 5000,
	});

	// Capture age text before editing
	const cardBefore = page
		.locator('[class*="rounded-2xl"]')
		.filter({ has: page.getByRole("heading", { name: "小明" }) })
		.first();
	const textBefore = await cardBefore.textContent();
	console.log("Age before edit:", textBefore);

	// Click 编辑档案 link inside the card
	const editLink = page.getByRole("link", { name: /编辑档案/ });
	await expect(editLink).toBeVisible({ timeout: 5000 });
	await editLink.click();

	// Must navigate to /baby/new?id=...
	await page.waitForURL(/\/baby\/new\?id=/, { timeout: 10000 });
	expect(page.url()).toContain("baby/new?id=");

	// Wait for form to hydrate and the query to load existing data
	await page.waitForSelector('input[id="name"]', { timeout: 8000 });

	// The existing baby data is fetched async; wait for the name field to be prefilled
	await page.waitForFunction(
		() => {
			const input = document.getElementById("name") as HTMLInputElement | null;
			return input && input.value.length > 0;
		},
		{ timeout: 8000 },
	);

	// Verify prefill
	const prefillName = await page.inputValue('input[id="name"]');
	expect(prefillName).toBe("小明");

	const prefillBirthday = await page.inputValue('input[id="birthday"]');
	expect(prefillBirthday).toBe("2024-01-15");

	// Gender small王子 button should carry the active border class
	const maleBtn = page.getByRole("button", { name: "小王子" });
	const maleBtnClass = await maleBtn.getAttribute("class");
	expect(maleBtnClass, "Male gender button should be active").toContain(
		"border-primary",
	);

	// Change birthday to an earlier date → age should increase after save
	await page.fill('input[id="birthday"]', "2023-06-01");

	const [updateResp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("baby.update"), {
			timeout: 20000,
		}),
		page.click('button[type="submit"]'),
	]);
	expect(updateResp.status()).toBe(200);

	// navigate(-1) should take us back to /profile
	await page.waitForURL(`${BASE}/profile`, { timeout: 10000 });
	await page.waitForSelector("text=我的宝宝", { timeout: 5000 });

	// Wait for TanStack Query to refetch and render the updated age
	await page.waitForTimeout(800);

	const cardAfter = page
		.locator('[class*="rounded-2xl"]')
		.filter({ has: page.getByRole("heading", { name: "小明" }) })
		.first();
	const textAfter = await cardAfter.textContent();
	console.log("Age after birthday change:", textAfter);

	// Age text must differ (earlier birthday = older = larger age numbers)
	expect(textAfter, "Age should change after birthday update").not.toBe(
		textBefore,
	);

	// Restore original birthday so later tests work consistently
	await editLink.click();
	await page.waitForURL(/\/baby\/new\?id=/, { timeout: 10000 });
	await page.waitForSelector('input[id="name"]', { timeout: 8000 });
	await page.waitForFunction(
		() => {
			const i = document.getElementById("name") as HTMLInputElement | null;
			return i && i.value.length > 0;
		},
		{ timeout: 8000 },
	);
	await page.fill('input[id="birthday"]', "2024-01-15");
	const [restoreResp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("baby.update"), {
			timeout: 20000,
		}),
		page.click('button[type="submit"]'),
	]);
	expect(restoreResp.status()).toBe(200);
	await page.waitForURL(`${BASE}/profile`, { timeout: 10000 });
});

// Test 6: Form validation — blank submit → Chinese errors, no network request
test("Form validation — blank submit shows Chinese errors; no request fired", async ({
	page,
}) => {
	await login(page);
	await page.goto(`${BASE}/baby/new`, { waitUntil: "domcontentloaded" });
	await page.waitForSelector('input[id="name"]', { timeout: 8000 });

	const trpcRequests: string[] = [];
	page.on("request", (req) => {
		if (
			req.url().includes("baby.create") ||
			req.url().includes("baby.update")
		) {
			trpcRequests.push(req.url());
		}
	});

	// Submit with ALL fields empty
	await page.click('button[type="submit"]');
	await page.waitForTimeout(400);

	expect(trpcRequests.length, "Should not fire request on blank submit").toBe(
		0,
	);

	await expect(
		page
			.locator("p.text-destructive")
			.filter({ hasText: "请输入昵称" })
			.first(),
	).toBeVisible({ timeout: 3000 });

	await expect(
		page
			.locator("p.text-destructive")
			.filter({ hasText: "请选择性别" })
			.first(),
	).toBeVisible({ timeout: 3000 });

	await expect(
		page
			.locator("p.text-destructive")
			.filter({ hasText: "请选择出生日期" })
			.first(),
	).toBeVisible({ timeout: 3000 });

	// Fill name + gender but leave birthday empty — still should fail
	trpcRequests.length = 0;
	await page.fill('input[id="name"]', "测试宝宝");
	// Click the "宝宝" (other) gender button — but "宝宝" also appears as body text,
	// so use the group of gender buttons specifically
	const genderButtons = page.locator('div.flex.gap-3 button[type="button"]');
	await genderButtons.nth(2).click(); // "宝宝" is the third option
	await page.click('button[type="submit"]');
	await page.waitForTimeout(400);

	expect(trpcRequests.length, "Should not fire request without birthday").toBe(
		0,
	);

	await expect(
		page
			.locator("p.text-destructive")
			.filter({ hasText: "请选择出生日期" })
			.first(),
	).toBeVisible({ timeout: 3000 });
});

// Test 7: AC-005 — Delete with two-step confirmation
test("AC-005 — delete requires confirmation; cancel keeps baby; confirm deletes", async ({
	page,
}) => {
	await login(page);
	await page.goto(`${BASE}/profile`);
	await page.waitForSelector("text=我的宝宝", { timeout: 8000 });

	// Switch to 小红 (target for deletion)
	const switcherBtn = page.locator('button[aria-haspopup="listbox"]');
	await switcherBtn.click();
	await page
		.locator("ul li")
		.filter({ hasText: "小红" })
		.getByRole("button")
		.click();
	await expect(page.getByRole("heading", { name: "小红" })).toBeVisible({
		timeout: 5000,
	});

	// --- Cancel flow: dialog opens, cancel doesn't delete ---
	const deleteBtn = page.getByRole("button", { name: /删除档案/ });
	await expect(deleteBtn).toBeVisible({ timeout: 5000 });
	await deleteBtn.click();

	// Confirmation dialog visible
	await expect(page.getByText("删除「小红」的档案？")).toBeVisible({
		timeout: 5000,
	});
	await expect(page.getByRole("button", { name: "确认删除" })).toBeVisible();
	await expect(page.getByRole("button", { name: "取消" })).toBeVisible();

	// Wire up delete request listener before clicking Cancel
	const deleteRequests: string[] = [];
	page.on("request", (req) => {
		if (req.url().includes("baby.delete")) deleteRequests.push(req.url());
	});

	await page.getByRole("button", { name: "取消" }).click();
	await expect(page.getByText("删除「小红」的档案？")).not.toBeVisible({
		timeout: 3000,
	});
	expect(deleteRequests.length, "Cancel should not fire delete request").toBe(
		0,
	);

	// 小红 card is still visible
	await expect(page.getByRole("heading", { name: "小红" })).toBeVisible({
		timeout: 3000,
	});

	// --- Confirm flow: dialog opens, confirm deletes ---
	await deleteBtn.click();
	await expect(page.getByText("删除「小红」的档案？")).toBeVisible({
		timeout: 5000,
	});

	const [deleteResp] = await Promise.all([
		page.waitForResponse((r) => r.url().includes("baby.delete"), {
			timeout: 20000,
		}),
		page.getByRole("button", { name: "确认删除" }).click(),
	]);
	expect(deleteResp.status()).toBe(200);

	// Dialog closes
	await expect(page.getByText("删除「小红」的档案？")).not.toBeVisible({
		timeout: 5000,
	});

	// 小红 should no longer appear in the switcher dropdown
	await page.waitForTimeout(800);
	await switcherBtn.click();

	// The list should NOT contain a 小红 entry any more
	const listItems = page.locator("ul li");
	const count = await listItems.count();
	let found = false;
	for (let i = 0; i < count; i++) {
		const text = await listItems.nth(i).textContent();
		if (text?.includes("小红")) {
			found = true;
			break;
		}
	}
	expect(found, "小红 should be removed from switcher after delete").toBe(
		false,
	);
	console.log(
		`Switcher has ${count} item(s) after deletion — 小红 not found ✓`,
	);
});
