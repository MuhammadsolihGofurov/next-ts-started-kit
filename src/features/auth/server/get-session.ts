import "server-only";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { getLocale } from "next-intl/server";
import { cache } from "react";
import { AUTH_TIMEOUT_MS } from "@/config/api";
import { AUTH_COOKIE, BACKEND_AUTH_PATHS } from "@/config/auth";
import { getServerEnv } from "@/env/server";
import { type Session, toSession } from "../session";

export class SessionUnavailableError extends Error {
	override readonly name = "SessionUnavailableError";
}

// cache(): bitta so'rov ichida layout + page chaqirsa ham backend'ga bir marta boriladi.
// null  — token yo'q yoki backend uni rad etdi (401/403) → login sahifasi.
// throw — backend ishlamayapti (5xx/timeout): foydalanuvchini login'ga otib yubormaymiz,
//         error.tsx "qayta urinish" ko'rsatadi. Aks holda backend 1 daqiqa o'chsa hamma "chiqib ketadi".
export const getSession = cache(async (): Promise<Session | null> => {
	// cookies()/getLocale() try'dan TASHQARIDA: ular Next'ning ichki signallarini tashlaydi
	const token = (await cookies()).get(AUTH_COOKIE)?.value;
	if (!token) return null;
	const locale = await getLocale();

	let response: Response;
	try {
		response = await fetch(`${getServerEnv().BACKEND_URL}${BACKEND_AUTH_PATHS.me}`, {
			headers: {
				Authorization: `Bearer ${token}`,
				Accept: "application/json",
				"Accept-Language": locale
			},
			cache: "no-store",
			signal: AbortSignal.timeout(AUTH_TIMEOUT_MS)
		});
	} catch (error) {
		throw new SessionUnavailableError("Backend unavailable", { cause: error });
	}

	if (response.status === 401 || response.status === 403) return null;
	if (!response.ok) throw new SessionUnavailableError(`Backend responded ${response.status}`);

	return toSession(await response.json().catch(() => null));
});

// Login sahifasi uchun: backend ishlamasa ham forma ko'rsatiladi.
// unstable_rethrow SHART: aks holda cookies() ning "dynamic rendering" signali ham yutiladi va
// Next sahifani build paytida STATIK qilib qo'yadi — sessiya tekshiruvi umuman ishlamay qoladi.
export const getSessionSafe = async () => {
	try {
		return await getSession();
	} catch (error) {
		unstable_rethrow(error);
		return null;
	}
};
