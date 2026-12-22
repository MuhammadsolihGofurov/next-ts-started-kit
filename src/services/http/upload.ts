// fetch'da yuklash progressi yo'q, shuning uchun XHR
import { API_BASE_PATH, BFF_TIMEOUT_MS } from "@/config/api";
import { ApiError, apiErrorFromBody, parseJson } from "./api-error";
import { getDocumentLocale } from "./client";
import { redirectToLogin } from "./redirect-to-login";

interface UploadOptions {
	onProgress?: (percent: number) => void;
	signal?: AbortSignal;
}

export const uploadWithProgress = <T>(
	path: string,
	formData: FormData,
	options: UploadOptions = {}
) =>
	new Promise<T>((resolve, reject) => {
		const { onProgress, signal } = options;
		if (signal?.aborted) {
			reject(new DOMException("Aborted", "AbortError"));
			return;
		}

		const xhr = new XMLHttpRequest();
		xhr.open("POST", `${API_BASE_PATH}${path}`);
		xhr.timeout = BFF_TIMEOUT_MS;
		xhr.setRequestHeader("Accept", "application/json");
		const locale = getDocumentLocale();
		if (locale) xhr.setRequestHeader("Accept-Language", locale);

		const handleAbort = () => xhr.abort();
		const cleanup = () => signal?.removeEventListener("abort", handleAbort);

		xhr.upload.addEventListener("progress", (event) => {
			if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100));
		});
		xhr.addEventListener("load", () => {
			cleanup();
			if (xhr.status === 401) redirectToLogin();
			const data = parseJson(xhr.responseText);
			if (xhr.status >= 200 && xhr.status < 300) {
				resolve(data as T); // tip chaqiruvchidan
				return;
			}
			reject(apiErrorFromBody(xhr.status, data, xhr.getResponseHeader("retry-after")));
		});
		const rejectNetwork = () => {
			cleanup();
			reject(new ApiError({ status: 0, message: "" }));
		};
		xhr.addEventListener("error", rejectNetwork);
		xhr.addEventListener("timeout", rejectNetwork);
		xhr.addEventListener("abort", () => {
			cleanup();
			reject(new DOMException("Aborted", "AbortError"));
		});
		signal?.addEventListener("abort", handleAbort, { once: true });

		xhr.send(formData);
	});
