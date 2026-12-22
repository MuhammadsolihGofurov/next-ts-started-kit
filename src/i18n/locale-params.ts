import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "next-intl";
import { routing } from "./routing";

// Next route tiplari `params` ni faqat `string` deb biladi (`Promise<{ locale: Locale }>` build'da
// type xatosi beradi). Shuning uchun page/layout'da `string` olinadi va shu yerda toraytiriladi.
export type LocaleParams = Promise<{ locale: string }>;

export const resolveLocale = async (params: LocaleParams): Promise<Locale> => {
	const { locale } = await params;
	if (!hasLocale(routing.locales, locale)) notFound();
	return locale;
};
