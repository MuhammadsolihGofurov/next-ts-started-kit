// Backend qanday shaklda qaytarsa ham komponentlar bir xil shakl oladi
import type { Paginated } from "@/types/api";

interface PageMeta {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
}

type LaravelPaginator<T> = PageMeta & { data: T[] };
type MetaPaginator<T> = { data: T[]; meta: PageMeta };
export type RawPaginated<T> = LaravelPaginator<T> | MetaPaginator<T> | T[];

const fromMeta = <T>(items: T[], meta: PageMeta): Paginated<T> => ({
	items,
	page: meta.current_page,
	pageCount: Math.max(1, meta.last_page),
	pageSize: meta.per_page,
	total: meta.total
});

export const toPaginated = <T>(raw: RawPaginated<T>): Paginated<T> => {
	if (Array.isArray(raw)) {
		return { items: raw, page: 1, pageCount: 1, pageSize: raw.length, total: raw.length };
	}
	if ("meta" in raw) return fromMeta(raw.data, raw.meta);
	return fromMeta(raw.data, raw);
};
