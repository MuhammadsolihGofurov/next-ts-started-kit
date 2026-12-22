import "server-only";
import type { NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";

// Faqat ruxsat etilgan headerlar backend'ga o'tadi (brauzer cookie'lari o'tmaydi).
// x-forwarded-for va user-agent — backend sessiya/kirish tarixida haqiqiy IP va qurilmani ko'rishi uchun.
// Laravel'da TrustProxies sozlangan bo'lishi kerak. Next oldida nginx bo'lmasa, x-forwarded-for'ni
// foydalanuvchi o'zi yozib yuborishi mumkin — IP'ga qarab qaror qilinadigan joyda bunga ishonmang.
const FORWARDED_HEADERS = [
	"accept",
	"content-type",
	"user-agent",
	"x-forwarded-for",
	"x-requested-with"
] as const;

export const resolveLocale = (value: string | null | undefined) =>
	hasLocale(routing.locales, value) ? value : routing.defaultLocale;

export const buildBackendHeaders = (request: NextRequest, token?: string) => {
	const headers = new Headers();
	for (const name of FORWARDED_HEADERS) {
		const value = request.headers.get(name);
		if (value) headers.set(name, value);
	}

	// Client fetch wrapper joriy locale'ni yuboradi; noto'g'ri qiymat default'ga tushadi
	headers.set("accept-language", resolveLocale(request.headers.get("accept-language")));

	if (token) headers.set("authorization", `Bearer ${token}`);
	return headers;
};
