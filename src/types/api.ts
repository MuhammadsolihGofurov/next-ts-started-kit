// `type` (interface emas): QueryParams (Record) ga mos kelishi uchun
export type ListParams = {
	page: number;
	per_page: number;
	search?: string;
};

export interface Paginated<T> {
	items: T[];
	page: number;
	pageCount: number;
	pageSize: number;
	total: number;
}
