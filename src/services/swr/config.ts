import type { SWRConfiguration } from "swr";
import { ApiError } from "@/services/http/api-error";

const MAX_ERROR_RETRIES = 2;

// Modul darajasida — har renderda yangi obyekt yaratilmaydi
export const swrConfig: SWRConfiguration = {
	revalidateOnFocus: false, // forma to'ldirayotganda ma'lumot "sakramaydi"
	revalidateOnReconnect: true,
	dedupingInterval: 5_000, // bir xil so'rov 5 s ichida bir marta ketadi
	keepPreviousData: true, // sahifa/filter almashganda jadval bo'shab qolmaydi
	errorRetryCount: MAX_ERROR_RETRIES,
	// 4xx — qayta urinishdan foyda yo'q; faqat tarmoq (0) va 5xx
	shouldRetryOnError: (error: unknown) =>
		!(error instanceof ApiError) || error.status === 0 || error.status >= 500
};
