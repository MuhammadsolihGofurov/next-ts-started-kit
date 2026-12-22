"use client";

import { type Locale, useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const LOCALE_LABELS: Record<Locale, string> = { uz: "O'zbekcha", ru: "Русский", en: "English" };

export const LocaleSwitcher = () => {
	const t = useTranslations("common");
	const locale = useLocale();
	const pathname = usePathname();

	const handleChange = (value: string) => {
		const nextLocale = routing.locales.find((item) => item === value);
		if (!nextLocale || nextLocale === locale) return;
		const href = getPathname({ href: pathname, locale: nextLocale });
		// Query faqat bosilganda o'qiladi: useSearchParams ishlatilmaydi → har bir layout'da
		// <Suspense> talab qilinmaydi va sahifa statik/dinamik rejimiga ta'sir qilmaydi.
		// To'liq reload ataylab: backend ma'lumotlari tilga bog'liq, SWR keshi eski tilda qolmasin.
		window.location.assign(`${href}${window.location.search}`);
	};

	return (
		<select
			value={locale}
			onChange={(event) => handleChange(event.target.value)}
			aria-label={t("language")}
			className="h-9 rounded-md border border-border bg-background px-2 text-sm">
			{routing.locales.map((item) => (
				<option key={item} value={item}>
					{LOCALE_LABELS[item]}
				</option>
			))}
		</select>
	);
};
