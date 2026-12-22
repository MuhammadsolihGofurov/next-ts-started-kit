"use client";

import { LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { logout } from "../api";

export const LogoutButton = () => {
	const t = useTranslations("common");
	const locale = useLocale();
	const [isPending, setIsPending] = useState(false);

	const handleLogout = async () => {
		setIsPending(true);
		// Backend javob bermasa ham chiqariladi: route handler cookie'ni baribir o'chiradi
		await logout().catch(() => undefined);
		// To'liq reload: SWR keshi va zustand xotirasidagi foydalanuvchi ma'lumoti qolmasin
		window.location.replace(`/${locale}/login`);
	};

	return (
		<button
			type="button"
			onClick={handleLogout}
			disabled={isPending}
			className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm hover:bg-muted/10 disabled:opacity-60">
			<LogOut className="size-4" aria-hidden />
			{t("logout")}
		</button>
	);
};
