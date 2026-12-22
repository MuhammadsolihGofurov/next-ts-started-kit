import { describe, expect, it } from "vitest";
import { hasPermission, toSession } from "./session";

describe("toSession", () => {
	it("rol va to'g'ridan-to'g'ri ruxsatlarni birlashtiradi (takrorsiz)", () => {
		const session = toSession({
			user: {
				id: 1,
				full_name: "Aziz Karimov",
				username: "aziz",
				roles: [{ permissions: [{ name: "users.view" }, { name: "users.create" }] }]
			},
			permissions: ["users.view", "reports.view"]
		});

		expect(session).toEqual({
			user: { id: 1, fullName: "Aziz Karimov", username: "aziz" },
			permissions: ["users.view", "reports.view", "users.create"]
		});
		expect(hasPermission(session, "users.create")).toBe(true);
		expect(hasPermission(session, "users.delete")).toBe(false);
	});

	it("{ data: {...} } o'ramini ochadi va rollarsiz javobni qabul qiladi", () => {
		expect(toSession({ data: { user: { id: 2, full_name: "Ali" } } })).toEqual({
			user: { id: 2, fullName: "Ali", username: null },
			permissions: []
		});
	});

	it("buzuq javobda null", () => {
		expect(toSession(null)).toBeNull();
		expect(toSession({ user: { id: "x" } })).toBeNull();
		expect(hasPermission(null, "users.view")).toBe(false);
	});
});
