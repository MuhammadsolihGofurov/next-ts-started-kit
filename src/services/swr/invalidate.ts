// Mutation'dan keyin shu URL'ning barcha variantlari yangilanadi
import { mutate } from "swr";

export const invalidate = (url: string) =>
	mutate((key) => key === url || (Array.isArray(key) && key[0] === url));
