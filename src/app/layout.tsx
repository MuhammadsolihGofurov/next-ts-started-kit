import type { ReactNode } from "react";

// Haqiqiy root layout — app/[locale]/layout.tsx (<html lang> o'sha yerda).
// Bu fayl app/not-found.tsx va global-error.tsx ishlashi uchun SHART: usiz Next build'da
// "not-found.tsx doesn't have a root layout" xatosi beradi.
export default function RootLayout({ children }: { children: ReactNode }) {
	return children;
}
