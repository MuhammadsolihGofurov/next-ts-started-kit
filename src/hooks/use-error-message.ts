// Har qanday xatoni foydalanuvchi tushunadigan matnga
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { ApiError } from "@/services/http/api-error";

const DEFAULT_RETRY_SECONDS = 60;

export const useErrorMessage = () => {
	const t = useTranslations("errors");

	return useCallback(
		(error: unknown): string => {
			if (!(error instanceof ApiError)) return t("unknown");
			if (error.status === 0) return t("network");
			if (error.status === 429) {
				return t("tooManyRequests", { seconds: error.retryAfter ?? DEFAULT_RETRY_SECONDS });
			}
			if (error.status === 403) return error.message || t("forbidden");
			// 502/504 — BFF backend'ga ulana olmadi: foydalanuvchi uchun bu "aloqa yo'q"
			if (error.status === 502 || error.status === 504) return t("network");
			if (error.status >= 500) return t("server");
			// Backend xabarlari Accept-Language bo'yicha allaqachon tarjima qilingan
			return error.message || t("unknown");
		},
		[t]
	);
};
