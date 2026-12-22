import { routing } from "@/i18n/routing";

let isRedirectingToLogin = false;

// 401 → login sahifasi. To'liq reload: SWR keshi va zustand xotirasi ham tozalanadi.
export const redirectToLogin = () => {
	if (typeof window === "undefined" || isRedirectingToLogin) return;

	const [, firstSegment = "", ...rest] = window.location.pathname.split("/");
	const hasLocalePrefix = (routing.locales as readonly string[]).includes(firstSegment);
	const locale = hasLocalePrefix ? firstSegment : routing.defaultLocale;
	const path = hasLocalePrefix ? `/${rest.join("/")}` : window.location.pathname;

	// Login sahifasining o'zida 401 bo'lsa — cheksiz reload bo'lmasin
	if (path === "/login" || path.startsWith("/login/")) return;

	isRedirectingToLogin = true;
	const next = encodeURIComponent(`${path}${window.location.search}`);
	window.location.replace(`/${locale}/login?next=${next}`);
};
