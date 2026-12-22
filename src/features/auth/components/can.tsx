// UI'ni yashiradi. Haqiqiy himoya — backend (403).
"use client";

import type { ReactNode } from "react";
import { usePermissions } from "../hooks/use-permissions";

interface CanProps {
	permission: string;
	children: ReactNode;
	fallback?: ReactNode;
}

export const Can = ({ permission, children, fallback = null }: CanProps) => {
	const { can } = usePermissions();
	return can(permission) ? children : fallback;
};
