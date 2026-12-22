import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { PAGE_SIZES, SEARCH_DEBOUNCE_MS } from "@/config/app";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";
import type { UsersSearch } from "../_hooks/use-users-list";

interface UsersFiltersProps {
	params: UsersSearch;
	onChange: (patch: Partial<UsersSearch>) => void;
}

export const UsersFilters = ({ params, onChange }: UsersFiltersProps) => {
	const t = useTranslations("common");
	const [search, setSearch] = useState(params.search);

	// URL tashqaridan o'zgarsa (orqaga tugmasi, havola) — input ham yangilanadi.
	// Qiymat mazmunan bir xil bo'lsa (faqat oxiridagi probel farqi) — foydalanuvchi matniga tegilmaydi.
	useEffect(() => {
		setSearch((current) => (current.trim() === params.search ? current : params.search));
	}, [params.search]);

	// Har harfda so'rov ketmaydi — foydalanuvchi to'xtagach bir marta
	const pushSearch = useDebouncedCallback((value: string) => {
		onChange({ search: value, page: 1 });
	}, SEARCH_DEBOUNCE_MS);

	const handleSearchChange = (value: string) => {
		setSearch(value);
		pushSearch(value);
	};

	return (
		<div className="flex flex-wrap items-center gap-2">
			<input
				type="search"
				value={search}
				onChange={(event) => handleSearchChange(event.target.value)}
				placeholder={t("search")}
				aria-label={t("search")}
				maxLength={200}
				className="h-9 w-64 rounded-md border border-border bg-background px-3 text-sm"
			/>
			<select
				value={params.per_page}
				onChange={(event) => onChange({ per_page: Number(event.target.value), page: 1 })}
				aria-label={t("perPage")}
				className="h-9 rounded-md border border-border bg-background px-2 text-sm">
				{PAGE_SIZES.map((size) => (
					<option key={size} value={size}>
						{size}
					</option>
				))}
			</select>
		</div>
	);
};
