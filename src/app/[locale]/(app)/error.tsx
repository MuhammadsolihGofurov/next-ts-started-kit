// Himoyalangan zonadagi sahifa xatolari — sidebar/header joyida qoladi; har doim client
"use client";

import { startTransition } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { useRouter } from "@/i18n/navigation";

interface AppErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function AppError({ reset }: AppErrorProps) {
	const router = useRouter();

	// Server komponent xatosida faqat reset() eski xatoni qayta ko'rsatadi — refresh ham kerak
	const handleRetry = () => {
		startTransition(() => {
			router.refresh();
			reset();
		});
	};

	return <ErrorState onRetry={handleRetry} />;
}
