// Loyihaga moslanadigan joy
export const AUTH_COOKIE = "app_session";
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // backend token muddatiga teng qiling

// Backend'dagi auth endpointlari (BACKEND_URL ga nisbatan)
export const BACKEND_AUTH_PATHS = {
	login: "/login",
	logout: "/logout",
	me: "/me"
} as const;

// Locale'siz yo'llar — auth talab qilmaydi
export const PUBLIC_PATHS = ["/login", "/forgot-password"] as const;
