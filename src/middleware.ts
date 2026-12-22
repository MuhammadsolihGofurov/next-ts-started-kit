import { type NextRequest, NextResponse } from "next/server";
import { hasLocale } from "next-intl";
import createMiddleware from "next-intl/middleware";
import { AUTH_COOKIE, PUBLIC_PATHS } from "@/config/auth";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const splitLocale = (pathname: string) => {
	const [, firstSegment = "", ...rest] = pathname.split("/");
	if (hasLocale(routing.locales, firstSegment)) {
		return { locale: firstSegment, path: `/${rest.join("/")}` };
	}
	return { locale: null, path: pathname };
};

const isPublicPath = (path: string) =>
	PUBLIC_PATHS.some((publicPath) => path === publicPath || path.startsWith(`${publicPath}/`));

export default function middleware(request: NextRequest) {
	const { locale, path } = splitLocale(request.nextUrl.pathname);

	// Optimistik tekshiruv: faqat cookie bormi. Token haqiqiyligini (app)/layout.tsx serverda tekshiradi.
	if (!isPublicPath(path) && !request.cookies.has(AUTH_COOKIE)) {
		// Locale'siz yo'lda (/users) til avval next-intl orqali aniqlanadi (cookie/Accept-Language),
		// shuning uchun bu yerda faqat locale'li yo'llar login'ga yo'naltiriladi
		if (locale) {
			const loginUrl = new URL(`/${locale}/login`, request.url);
			if (path !== "/") loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`);
			return NextResponse.redirect(loginUrl);
		}
	}

	return handleI18nRouting(request);
}

export const config = {
	matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"]
};
