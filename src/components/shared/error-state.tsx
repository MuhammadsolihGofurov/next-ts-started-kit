"use client";

import { useTranslations } from "next-intl";

interface ErrorStateProps {
	message?: string;
	onRetry: () => void;
}

export const ErrorState = ({ message, onRetry }: ErrorStateProps) => {
	const t = useTranslations();

	return (
		<div role="alert" className="grid justify-items-start gap-3 p-6">
			<p>{message ?? t("errors.unknown")}</p>
			<button
				type="button"
				onClick={onRetry}
				className="rounded-md border border-border px-3 py-1.5 text-sm">
				{t("common.retry")}
			</button>
		</div>
	);
};
