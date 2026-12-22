"use client";

import { PanelLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { useSession } from "@/features/auth/hooks/use-session";
import { useUiActions } from "@/store/ui";

export const AppHeader = () => {
	const t = useTranslations("common");
	const { toggleSidebar } = useUiActions();
	const { data: session } = useSession();

	return (
		<header className="flex h-14 items-center justify-between gap-3 border-border border-b px-4">
			<button
				type="button"
				onClick={toggleSidebar}
				aria-label={t("toggleSidebar")}
				className="hidden size-9 items-center justify-center rounded-md hover:bg-muted/10 md:inline-flex">
				<PanelLeft className="size-5" aria-hidden />
			</button>

			<div className="ml-auto flex items-center gap-2">
				{session && <span className="hidden text-sm sm:inline">{session.user.fullName}</span>}
				<LocaleSwitcher />
				<ThemeToggle />
				<LogoutButton />
			</div>
		</header>
	);
};
