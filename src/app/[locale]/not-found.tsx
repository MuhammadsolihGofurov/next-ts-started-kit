import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
	const t = useTranslations("common");

	return (
		<main className="grid min-h-dvh place-items-center p-4">
			<div className="grid justify-items-center gap-4 text-center">
				<p className="font-semibold text-5xl">404</p>
				<h1 className="text-lg">{t("notFound")}</h1>
				<Link href="/" className="rounded-md border border-border px-3 py-1.5 text-sm">
					{t("backHome")}
				</Link>
			</div>
		</main>
	);
}
