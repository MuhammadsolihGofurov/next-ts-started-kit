// Oddiy <table> — o'zingizning components/ui/ dagi jadvalingiz bilan almashtirasiz.
// Muhimi — props shakli: rows, isLoading, isValidating.
import { useTranslations } from "next-intl";
import type { User } from "@/api/users";
import { cn } from "@/utils/cn";

interface UsersTableProps {
	users: User[];
	isLoading: boolean;
	isValidating: boolean;
}

export const UsersTable = ({ users, isLoading, isValidating }: UsersTableProps) => {
	const t = useTranslations("users");
	const tCommon = useTranslations("common");

	if (isLoading) return <p className="text-muted text-sm">{tCommon("loading")}</p>;
	if (users.length === 0) return <p className="text-muted text-sm">{tCommon("noData")}</p>;

	return (
		<div
			aria-busy={isValidating}
			className={cn(
				"overflow-x-auto rounded-md border border-border transition-opacity",
				isValidating && "opacity-60"
			)}>
			<table className="w-full text-left text-sm">
				<thead className="border-border border-b">
					<tr>
						<th className="px-3 py-2 font-medium">{t("columns.fullName")}</th>
						<th className="px-3 py-2 font-medium">{t("columns.username")}</th>
						<th className="px-3 py-2 font-medium">{t("columns.phone")}</th>
						<th className="px-3 py-2 font-medium">{t("columns.status")}</th>
					</tr>
				</thead>
				<tbody>
					{users.map((user) => (
						<tr key={user.id} className="border-border border-b last:border-0">
							<td className="px-3 py-2">{user.full_name}</td>
							<td className="px-3 py-2">{user.username}</td>
							<td className="px-3 py-2">{user.phone ?? "—"}</td>
							<td className="px-3 py-2">
								{user.is_active ? t("status.active") : t("status.inactive")}
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
