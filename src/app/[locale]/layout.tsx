import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { clientEnv } from "@/env/client";
import { routing } from "@/i18n/routing";
import { fontBrand } from "../fonts";
import { Providers } from "./providers";
import "../globals.css";

export const metadata: Metadata = {
	title: {
		default: clientEnv.NEXT_PUBLIC_APP_NAME,
		template: `%s | ${clientEnv.NEXT_PUBLIC_APP_NAME}`
	},
	robots: { index: false, follow: false } // CRM qidiruv tizimlarida ko'rinmasin
};

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
	children: ReactNode;
	params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
	const { locale } = await params;
	if (!hasLocale(routing.locales, locale)) notFound();
	setRequestLocale(locale);

	return (
		// suppressHydrationWarning: next-themes <html> class'ini hydrate'dan oldin qo'yadi
		<html lang={locale} className={fontBrand.variable} suppressHydrationWarning>
			<body className="min-h-dvh bg-background font-sans text-foreground antialiased">
				<NextIntlClientProvider>
					<Providers>{children}</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
