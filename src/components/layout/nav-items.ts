import { LayoutDashboard, type LucideIcon, Users } from "lucide-react";
import type messages from "@/messages/uz.json";

export interface NavItem {
	href: string;
	labelKey: keyof (typeof messages)["nav"];
	icon: LucideIcon;
	// Berilsa — faqat shu ruxsati borlarga ko'rinadi (himoya emas, faqat UI)
	permission?: string;
}

export const NAV_ITEMS: readonly NavItem[] = [
	{ href: "/", labelKey: "dashboard", icon: LayoutDashboard },
	{ href: "/users", labelKey: "users", icon: Users, permission: "users.view" }
];
