import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [react()],
	// `@/*` alias'i tsconfig.json dan (Vite 7+ o'zi o'qiydi, alohida plagin kerak emas)
	resolve: { tsconfigPaths: true },
	test: {
		environment: "jsdom",
		setupFiles: ["./vitest.setup.ts"],
		include: ["src/**/*.test.{ts,tsx}"],
		css: false,
		restoreMocks: true,
		// next-intl `next/navigation` ni kengaytmasiz import qiladi — Vite orqali o'tkazilmasa ESM xatosi
		server: { deps: { inline: ["next-intl"] } }
	}
});
