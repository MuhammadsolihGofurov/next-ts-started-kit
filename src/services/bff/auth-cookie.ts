import "server-only";
import { AUTH_COOKIE_MAX_AGE } from "@/config/auth";
import { getServerEnv } from "@/env/server";

const getBaseOptions = () => ({
	httpOnly: true,
	secure: getServerEnv().COOKIE_SECURE,
	sameSite: "lax" as const,
	path: "/"
});

export const getAuthCookieOptions = () => ({ ...getBaseOptions(), maxAge: AUTH_COOKIE_MAX_AGE });

// O'chirishda ham xuddi shu atributlar (path/secure/sameSite) bo'lishi kerak — aks holda
// ba'zi brauzerlar eski cookie'ni o'chirmaydi
export const getExpiredAuthCookieOptions = () => ({ ...getBaseOptions(), maxAge: 0 });
