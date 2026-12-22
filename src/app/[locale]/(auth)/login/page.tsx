import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";
import { getSessionSafe } from "@/features/auth/server/get-session";
import { type LocaleParams, resolveLocale } from "@/i18n/locale-params";
import { redirect } from "@/i18n/navigation";

// Har so'rovda cookie tekshiriladi (kirgan foydalanuvchi bosh sahifaga yo'naltiriladi)
export const dynamic = "force-dynamic";

interface LoginPageProps {
	params: LocaleParams;
}

export async function generateMetadata({ params }: LoginPageProps): Promise<Metadata> {
	const locale = await resolveLocale(params);
	const t = await getTranslations({ locale, namespace: "auth" });
	return { title: t("title") };
}

export default async function LoginPage({ params }: LoginPageProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	// Token HAQIQIY bo'lsagina bosh sahifaga (eskirgan cookie bilan cheksiz redirect bo'lmaydi).
	// Backend ishlamasa — forma baribir ko'rsatiladi (getSessionSafe).
	// redirect() try/catch'dan TASHQARIDA: u exception tashlab ishlaydi.
	const session = await getSessionSafe();
	if (session) return redirect({ href: "/", locale });

	return (
		<main className="grid min-h-dvh place-items-center p-4">
			<Suspense fallback={null}>
				<LoginForm />
			</Suspense>
		</main>
	);
}
