// Token haqiqiyligi SERVERDA tekshiriladi
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SessionProvider } from "@/features/auth/components/session-provider";
import { getSession } from "@/features/auth/server/get-session";
import { type LocaleParams, resolveLocale } from "@/i18n/locale-params";
import { redirect } from "@/i18n/navigation";

// Himoyalangan zona hech qachon statik keshlanmaydi (har so'rovda sessiya tekshiriladi)
export const dynamic = "force-dynamic";

interface AppLayoutProps {
	children: ReactNode;
	params: LocaleParams;
}

export default async function AppLayout({ children, params }: AppLayoutProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	// Backend ishlamasa getSession throw qiladi. Layout xatosini o'zi bilan yonma-yon turgan
	// (app)/error.tsx USHLAMAYDI — uni bir pog'ona yuqoridagi [locale]/error.tsx ushlaydi.
	const session = await getSession();
	if (!session) return redirect({ href: "/login", locale });

	return (
		<SessionProvider session={session}>
			<AppShell>{children}</AppShell>
		</SessionProvider>
	);
}
