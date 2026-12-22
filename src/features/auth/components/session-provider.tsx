"use client";

import type { ReactNode } from "react";
import { SWRConfig } from "swr";
import { SESSION_KEY } from "../hooks/use-session";
import type { Session } from "../session";

interface SessionProviderProps {
	session: Session;
	children: ReactNode;
}

export const SessionProvider = ({ session, children }: SessionProviderProps) => (
	<SWRConfig value={{ fallback: { [SESSION_KEY]: session } }}>{children}</SWRConfig>
);
