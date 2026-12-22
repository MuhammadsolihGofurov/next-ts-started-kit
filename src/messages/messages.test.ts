import { describe, expect, it } from "vitest";
import en from "./en.json";
import ru from "./ru.json";
import uz from "./uz.json";

const flattenKeys = (value: object, prefix = ""): string[] =>
	Object.entries(value).flatMap(([key, child]) =>
		typeof child === "object" && child !== null
			? flattenKeys(child, `${prefix}${key}.`)
			: [`${prefix}${key}`]
	);

const uzKeys = flattenKeys(uz).sort();

describe("messages", () => {
	it.each([
		["ru", ru],
		["en", en]
	])("%s.json kalitlari uz.json bilan bir xil", (_locale, messages) => {
		expect(flattenKeys(messages).sort()).toEqual(uzKeys);
	});
});
