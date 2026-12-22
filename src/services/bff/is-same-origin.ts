import "server-only";
import type { NextRequest } from "next/server";

// CSRF himoyasi: o'zgartiruvchi so'rovlar faqat o'z domenimizdan qabul qilinadi.
// Brauzer POST/PUT/PATCH/DELETE fetch'da Origin'ni har doim yuboradi; uni JS'dan soxtalab bo'lmaydi.
export const isSameOrigin = (request: NextRequest) => {
	const origin = request.headers.get("origin");
	if (!origin) return false;
	// Proxy zanjirida "a.uz, b.uz" bo'lishi mumkin — birinchisi foydalanuvchi ko'rgan domen
	const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
	const host = forwardedHost || request.headers.get("host");
	if (!host) return false;
	try {
		return new URL(origin).host === host;
	} catch {
		return false;
	}
};
