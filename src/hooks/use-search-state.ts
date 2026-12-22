// URL state, zod bilan type-safe
// usePathname bu yerda ataylab `next/navigation` dan: replaceState'ga locale prefiksi bilan
// TO'LIQ yo'l kerak (`@/i18n/navigation` dagi usePathname prefiksni olib tashlaydi).
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import type { z } from "zod";

type SearchValue = string | number | null | undefined;

export const useSearchState = <TSchema extends z.ZodObject>(schema: TSchema) => {
	const searchParams = useSearchParams();
	const pathname = usePathname();

	const state: z.infer<TSchema> = useMemo(
		() => schema.parse(Object.fromEntries(searchParams)),
		[schema, searchParams]
	);

	const setState = useCallback(
		(patch: { [K in keyof z.infer<TSchema>]?: SearchValue }) => {
			const next = new URLSearchParams(searchParams);
			for (const [key, value] of Object.entries(patch)) {
				if (value == null || value === "") next.delete(key);
				else next.set(key, String(value));
			}
			const query = next.toString();
			// history.replaceState — serverga so'rovsiz (shallow). Next uni useSearchParams bilan sinxronlaydi.
			window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
		},
		[pathname, searchParams]
	);

	return [state, setState] as const;
};
