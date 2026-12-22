// (app)/layout.tsx dagi xatolar (masalan /me — backend o'chiq) shu yerga tushadi
"use client";

import { ErrorState } from "@/components/shared/error-state";

interface LocaleErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

// Layout xatosida reset() yetmaydi — serverdan qayta so'rash uchun to'liq reload
const reloadPage = () => window.location.reload();

export default function LocaleError(_props: LocaleErrorProps) {
	return (
		<main className="grid min-h-dvh place-items-center p-4">
			<ErrorState onRetry={reloadPage} />
		</main>
	);
}
