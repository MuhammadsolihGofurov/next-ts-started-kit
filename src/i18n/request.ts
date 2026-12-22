import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { APP_TIME_ZONE } from "@/config/app";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
	const requested = await requestLocale;
	const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

	return {
		locale,
		// Server va client'da bir xil vaqt zonasi — sanalarda hydration xatosi bo'lmaydi
		timeZone: APP_TIME_ZONE,
		messages: (await import(`../messages/${locale}.json`)).default
	};
});
