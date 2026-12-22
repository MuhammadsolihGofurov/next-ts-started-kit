import { ShieldAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";

// Server komponent: JS yubormaydi
export const ForbiddenState = async () => {
	const t = await getTranslations("common");

	return (
		<div role="alert" className="grid justify-items-center gap-3 p-10 text-center">
			<ShieldAlert className="size-10 text-muted" aria-hidden />
			<p className="text-muted">{t("forbidden")}</p>
		</div>
	);
};
