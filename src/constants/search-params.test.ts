import { describe, expect, it } from "vitest";
import { listParamsSchema } from "./search-params";

describe("listParamsSchema", () => {
	it("to'g'ri qiymatlarni o'qiydi", () => {
		expect(listParamsSchema.parse({ page: "3", per_page: "50", search: " ali " })).toEqual({
			page: 3,
			per_page: 50,
			search: "ali"
		});
	});

	it("axlat qiymatlar default'ga qaytadi, xato tashlamaydi", () => {
		expect(
			listParamsSchema.parse({ page: "-1", per_page: "99999", search: "x".repeat(500) })
		).toEqual({ page: 1, per_page: 20, search: "" });
		expect(listParamsSchema.parse({})).toEqual({ page: 1, per_page: 20, search: "" });
	});
});
