// Ikonka CSS bilan almashadi: hydration xatosi yo'q
"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

export const ThemeToggle = () => {
	const t = useTranslations("common");
	const { resolvedTheme, setTheme } = useTheme();

	return (
		<button
			type="button"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
			aria-label={t("toggleTheme")}
			className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted/10">
			<Sun className="size-5 dark:hidden" aria-hidden />
			<Moon className="hidden size-5 dark:block" aria-hidden />
		</button>
	);
};
