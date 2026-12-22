import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSession } from "@/features/auth/server/get-session";
import { type LocaleParams, resolveLocale } from "@/i18n/locale-params";

interface DashboardPageProps {
	params: LocaleParams;
}

export async function generateMetadata({ params }: DashboardPageProps): Promise<Metadata> {
	const locale = await resolveLocale(params);
	const t = await getTranslations({ locale, namespace: "dashboard" });
	return { title: t("title") };
}

export default async function DashboardPage({ params }: DashboardPageProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	const t = await getTranslations("dashboard");
	// getSession cache'langan — layout bilan bitta so'rov
	const session = await getSession();

	return (
		<section className="grid gap-2">
			<h1 className="font-semibold text-xl">{t("title")}</h1>
			{session && <p className="text-muted">{t("welcome", { name: session.user.fullName })}</p>}
		</section>
	);
}
