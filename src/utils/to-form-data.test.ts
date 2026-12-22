import { describe, expect, it } from "vitest";
import { toFormData } from "./to-form-data";

describe("toFormData", () => {
	it("massiv elementlarini alohida qo'shadi", () => {
		expect(toFormData({ ids: [1, 2] }).getAll("ids[]")).toEqual(["1", "2"]);
	});

	it("faylni o'zgartirmasdan qo'shadi", () => {
		const file = new File(["x"], "a.txt");
		expect(toFormData({ file }).get("file")).toBeInstanceOf(File);
	});

	it("boolean'ni 1/0 qiladi va null'ni tashlab ketadi", () => {
		const formData = toFormData({ isActive: true, note: null });
		expect(formData.get("isActive")).toBe("1");
		expect(formData.has("note")).toBe(false);
	});

	it("obyektlar massivini indeks bilan qo'shadi", () => {
		expect(toFormData({ items: [{ id: 5 }] }).get("items[0][id]")).toBe("5");
	});

	it("sanani ISO formatda yozadi", () => {
		const date = new Date("2026-01-02T03:04:05.000Z");
		expect(toFormData({ date }).get("date")).toBe("2026-01-02T03:04:05.000Z");
	});
});
