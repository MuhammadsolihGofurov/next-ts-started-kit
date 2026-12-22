import { z } from "zod";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/config/app";

const ALLOWED_PAGE_SIZES = new Set<number>(PAGE_SIZES);

// URL'dagi har qanday "axlat" default qiymatga qaytadi (.catch) — sahifa hech qachon yiqilmaydi.
// ?per_page=99999 → 20: backend'ni katta so'rov bilan yuklab bo'lmaydi.
export const listParamsSchema = z.object({
	page: z.coerce.number().int().min(1).catch(1),
	per_page: z.coerce
		.number()
		.int()
		.refine((value) => ALLOWED_PAGE_SIZES.has(value))
		.catch(DEFAULT_PAGE_SIZE),
	search: z.string().trim().max(200).catch("")
});
