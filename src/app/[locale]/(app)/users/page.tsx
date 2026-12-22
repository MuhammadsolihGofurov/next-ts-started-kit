import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ForbiddenState } from "@/components/shared/forbidden-state";
import { getSession } from "@/features/auth/server/get-session";
import { hasPermission } from "@/features/auth/session";
import { type LocaleParams, resolveLocale } from "@/i18n/locale-params";
import { UsersView } from "./_components/users-view";

interface UsersPageProps {
	params: LocaleParams;
}

export async function generateMetadata({ params }: UsersPageProps): Promise<Metadata> {
	const locale = await resolveLocale(params);
	const t = await getTranslations({ locale, namespace: "users" });
	return { title: t("title") };
}

export default async function UsersPage({ params }: UsersPageProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	// getSession cache'langan — layout bilan bitta so'rov
	const session = await getSession();
	if (!hasPermission(session, "users.view")) return <ForbiddenState />;

	return (
		// useSearchParams ishlatadigan client komponent Suspense ichida bo'lishi shart
		<Suspense fallback={null}>
			<UsersView />
		</Suspense>
	);
}
