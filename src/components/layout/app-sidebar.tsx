"use client";

import { useTranslations } from "next-intl";
import { usePermissions } from "@/features/auth/hooks/use-permissions";
import { Link, usePathname } from "@/i18n/navigation";
import { useIsSidebarCollapsed } from "@/store/ui";
import { cn } from "@/utils/cn";
import { NAV_ITEMS } from "./nav-items";

const isActivePath = (pathname: string, href: string) =>
	href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export const AppSidebar = () => {
	const t = useTranslations("nav");
	const pathname = usePathname();
	const isCollapsed = useIsSidebarCollapsed();
	const { can } = usePermissions();

	const items = NAV_ITEMS.filter((item) => !item.permission || can(item.permission));

	return (
		<aside
			className={cn(
				"hidden shrink-0 border-border border-r transition-[width] md:block",
				isCollapsed ? "w-16" : "w-60"
			)}>
			<nav className="grid gap-1 p-2">
				{items.map(({ href, labelKey, icon: Icon }) => {
					const isActive = isActivePath(pathname, href);
					return (
						<Link
							key={href}
							href={href}
							aria-current={isActive ? "page" : undefined}
							title={isCollapsed ? t(labelKey) : undefined}
							className={cn(
								"flex h-10 items-center gap-3 rounded-md px-3 text-sm hover:bg-muted/10",
								isActive && "bg-primary/10 font-medium text-primary"
							)}>
							<Icon className="size-5 shrink-0" aria-hidden />
							<span className={cn("truncate", isCollapsed && "sr-only")}>{t(labelKey)}</span>
						</Link>
					);
				})}
			</nav>
		</aside>
	);
};
