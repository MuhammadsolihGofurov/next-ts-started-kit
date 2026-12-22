import { describe, expect, it } from "vitest";
import { getSafeRedirect } from "./get-safe-redirect";

describe("getSafeRedirect", () => {
	it.each(["/users", "/users?page=2"])("ichki yo'lni qaytaradi: %s", (path) => {
		expect(getSafeRedirect(path)).toBe(path);
	});

	it.each([
		null,
		undefined,
		"",
		"https://evil.com",
		"//evil.com",
		"/\\evil.com",
		"/\t/evil.com",
		"/\n/evil.com"
	])("tashqi yoki bo'sh qiymatni bloklaydi: %j", (value) => {
		expect(getSafeRedirect(value)).toBe("/");
	});
});
