import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { AppSidebar } from "./app-sidebar";

interface AppShellProps {
	children: ReactNode;
}

// Server komponent: faqat kompozitsiya. Interaktiv qismlar (sidebar, header) — o'zi client.
export const AppShell = ({ children }: AppShellProps) => (
	<div className="flex min-h-dvh">
		<AppSidebar />
		<div className="flex min-w-0 flex-1 flex-col">
			<AppHeader />
			<main className="flex-1 p-4 md:p-6">{children}</main>
		</div>
	</div>
);
