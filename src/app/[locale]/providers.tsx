"use client";

import { ThemeProvider } from "next-themes";
import { type ReactNode, useEffect } from "react";
import { SWRConfig } from "swr";
import { swrConfig } from "@/services/swr/config";
import { useUiStore } from "@/store/ui";

interface ProvidersProps {
	children: ReactNode;
}

export const Providers = ({ children }: ProvidersProps) => {
	useEffect(() => {
		void useUiStore.persist.rehydrate();
	}, []);

	return (
		<ThemeProvider
			attribute="class"
			defaultTheme="light"
			enableSystem={false}
			disableTransitionOnChange>
			<SWRConfig value={swrConfig}>
				{children}
				{/* <Toaster /> — components/ui/ da o'zingiz yozasiz */}
			</SWRConfig>
		</ThemeProvider>
	);
};
