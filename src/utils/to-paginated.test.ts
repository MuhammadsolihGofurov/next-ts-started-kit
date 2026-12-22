import { describe, expect, it } from "vitest";
import { toPaginated } from "./to-paginated";

const meta = { current_page: 2, last_page: 5, per_page: 20, total: 90 };
const expected = { items: [{ id: 1 }], page: 2, pageCount: 5, pageSize: 20, total: 90 };

describe("toPaginated", () => {
	it("Laravel paginator", () => {
		expect(toPaginated({ data: [{ id: 1 }], ...meta })).toEqual(expected);
	});

	it("Resource collection ({ data, meta })", () => {
		expect(toPaginated({ data: [{ id: 1 }], meta })).toEqual(expected);
	});

	it("oddiy massiv — bitta sahifa", () => {
		expect(toPaginated([{ id: 1 }, { id: 2 }])).toEqual({
			items: [{ id: 1 }, { id: 2 }],
			page: 1,
			pageCount: 1,
			pageSize: 2,
			total: 2
		});
	});

	it("bo'sh natijada pageCount kamida 1", () => {
		expect(toPaginated({ data: [], ...meta, last_page: 0, total: 0 }).pageCount).toBe(1);
	});
});
