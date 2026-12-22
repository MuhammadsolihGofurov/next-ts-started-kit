import { expect, test } from "@playwright/test";

const username = process.env.E2E_USERNAME ?? "";
const password = process.env.E2E_PASSWORD ?? "";
const AUTH_COOKIE = "app_session";

test("himoyalangan sahifa login'ga yo'naltiradi", async ({ page }) => {
	await page.goto("/uz/users");
	await expect(page).toHaveURL(/\/uz\/login\?next=%2Fusers/);
});

test("locale'siz yo'l locale bilan login'ga boradi", async ({ page }) => {
	await page.goto("/users");
	await expect(page).toHaveURL(/\/(uz|ru|en)\/login\?next=%2Fusers/);
});

test("soxta cookie bilan ham himoyalangan sahifa ochilmaydi", async ({ page, context }) => {
	await context.addCookies([{ name: AUTH_COOKIE, value: "fake", domain: "localhost", path: "/" }]);
	await page.goto("/uz/users");
	// Backend tokenni rad etadi yoki ishlamaydi — har ikkala holda ham ichki sahifa ko'rinmaydi
	await expect(page.getByRole("table")).toHaveCount(0);
});

test("token JavaScript va localStorage'da ko'rinmaydi", async ({ page, context }) => {
	test.skip(!username || !password, "E2E_USERNAME / E2E_PASSWORD berilmagan");

	await page.goto("/uz/login");
	await page.getByLabel("Login", { exact: true }).fill(username);
	await page.getByLabel("Parol", { exact: true }).fill(password);
	await page.getByRole("button", { name: "Kirish", exact: true }).click();
	await page.waitForURL((url) => !url.pathname.includes("/login"));

	const authCookie = (await context.cookies()).find((cookie) => cookie.name === AUTH_COOKIE);
	expect(authCookie?.httpOnly).toBe(true);
	expect(await page.evaluate(() => document.cookie)).not.toContain(AUTH_COOKIE);
	expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/token/i);
});
