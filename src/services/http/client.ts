import { API_BASE_PATH, APP_API_BASE_PATH, REQUEST_TIMEOUT_MS } from "@/config/api";
import { ApiError, apiErrorFromBody, parseJson } from "./api-error";
import { redirectToLogin } from "./redirect-to-login";

type QueryValue = string | number | boolean | null | undefined | readonly (string | number)[];
export type QueryParams = Record<string, QueryValue>;

interface RequestOptions {
	params?: QueryParams;
	json?: unknown;
	body?: FormData;
	signal?: AbortSignal;
	headers?: HeadersInit;
}

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface HttpClientOptions {
	baseUrl: string;
	redirectOnUnauthorized: boolean;
}

export const getDocumentLocale = () =>
	typeof document === "undefined" ? undefined : document.documentElement.lang || undefined;

export const buildUrl = (baseUrl: string, path: string, params?: QueryParams) => {
	const search = new URLSearchParams();
	for (const [key, value] of Object.entries(params ?? {})) {
		if (value == null || value === "") continue;
		// Massivlar Laravel uslubida: ids[]=1&ids[]=2
		if (Array.isArray(value)) for (const item of value) search.append(`${key}[]`, String(item));
		else search.append(key, String(value));
	}
	const query = search.toString();
	return `${baseUrl}${path}${query ? `?${query}` : ""}`;
};

// AbortSignal.timeout / AbortSignal.any eski brauzerlarda yo'q — qo'lda
const createTimeoutSignal = (external: AbortSignal | undefined, ms: number) => {
	const controller = new AbortController();
	const abort = () => controller.abort();
	const timer = setTimeout(abort, ms);
	if (external?.aborted) controller.abort();
	external?.addEventListener("abort", abort, { once: true });
	return {
		signal: controller.signal,
		// Listener ham olib tashlanadi — uzoq yashaydigan signal'da xotira yig'ilmasin
		clear: () => {
			clearTimeout(timer);
			external?.removeEventListener("abort", abort);
		}
	};
};

export const createHttpClient = ({ baseUrl, redirectOnUnauthorized }: HttpClientOptions) => {
	const request = async <T>(method: HttpMethod, path: string, options: RequestOptions = {}) => {
		const { params, json, body, signal, headers } = options;

		const requestHeaders = new Headers(headers);
		requestHeaders.set("Accept", "application/json");
		const locale = getDocumentLocale();
		if (locale) requestHeaders.set("Accept-Language", locale);
		if (json !== undefined) requestHeaders.set("Content-Type", "application/json");

		const timeout = createTimeoutSignal(signal, REQUEST_TIMEOUT_MS);
		let response: Response;
		let text: string;
		try {
			response = await fetch(buildUrl(baseUrl, path, params), {
				method,
				headers: requestHeaders,
				body: json !== undefined ? JSON.stringify(json) : body,
				signal: timeout.signal,
				credentials: "same-origin"
			});
			// Tana ham timeout ichida o'qiladi — javob boshi kelib, tanasi osilib qolishi mumkin
			text = await response.text();
		} catch (error) {
			if (signal?.aborted) throw error; // chaqiruvchining o'zi bekor qildi
			throw new ApiError({ status: 0, message: "" }); // tarmoq yoki timeout
		} finally {
			timeout.clear();
		}

		if (response.status === 401 && redirectOnUnauthorized) redirectToLogin();

		const data = parseJson(text);
		if (!response.ok) {
			throw apiErrorFromBody(response.status, data, response.headers.get("retry-after"));
		}
		// Javob tipini chaqiruvchi beradi; ishonchsiz endpoint bo'lsa zod bilan tekshiring
		return data as T;
	};

	return {
		get: <T>(path: string, options?: Omit<RequestOptions, "json" | "body">) =>
			request<T>("GET", path, options),
		post: <T>(path: string, options?: RequestOptions) => request<T>("POST", path, options),
		put: <T>(path: string, options?: RequestOptions) => request<T>("PUT", path, options),
		patch: <T>(path: string, options?: RequestOptions) => request<T>("PATCH", path, options),
		delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options)
	};
};

// Backend so'rovlari (BFF orqali). 401 → login sahifasi.
export const http = createHttpClient({ baseUrl: API_BASE_PATH, redirectOnUnauthorized: true });

// Next route handler'lari (login/logout). Login'dagi 401 redirect qilmasligi kerak.
export const appHttp = createHttpClient({
	baseUrl: APP_API_BASE_PATH,
	redirectOnUnauthorized: false
});
