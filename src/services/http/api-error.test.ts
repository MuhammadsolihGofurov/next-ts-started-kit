import { describe, expect, it } from "vitest";
import { apiErrorFromBody, parseJson } from "./api-error";

describe("apiErrorFromBody", () => {
	it("Laravel 422 javobini o'qiydi", () => {
		const error = apiErrorFromBody(422, { message: "Xato", errors: { username: ["Band"] } }, null);
		expect(error.status).toBe(422);
		expect(error.message).toBe("Xato");
		expect(error.errors).toEqual({ username: ["Band"] });
	});

	it("buzuq maydonlar boshqalarini buzmaydi", () => {
		const error = apiErrorFromBody(400, { error: "Bad", errors: "not-an-object" }, "30");
		expect(error.message).toBe("Bad");
		expect(error.errors).toEqual({});
		expect(error.retryAfter).toBe(30);
	});

	it("JSON bo'lmagan javob", () => {
		expect(parseJson("<html>")).toBeNull();
		expect(parseJson("")).toBeNull();
		expect(apiErrorFromBody(500, null, "abc").retryAfter).toBeNull();
	});
});
