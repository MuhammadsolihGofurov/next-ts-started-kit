import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { ThemeToggle } from "@/components/shared/theme-toggle";

interface AuthLayoutProps {
	children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
	return (
		<div className="relative min-h-dvh">
			<div className="absolute top-4 right-4 flex items-center gap-2">
				<LocaleSwitcher />
				<ThemeToggle />
			</div>
			{children}
		</div>
	);
}
