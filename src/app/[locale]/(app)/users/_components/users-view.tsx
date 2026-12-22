"use client";

import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/shared/error-state";
import { useErrorMessage } from "@/hooks/use-error-message";
import { useUsersList } from "../_hooks/use-users-list";
import { UsersFilters } from "./users-filters";
import { UsersTable } from "./users-table";

export const UsersView = () => {
	const t = useTranslations("users");
	const getErrorMessage = useErrorMessage();
	const list = useUsersList();

	if (list.error && list.users.length === 0) {
		return <ErrorState message={getErrorMessage(list.error)} onRetry={list.retry} />;
	}

	return (
		<section className="grid gap-4">
			<header className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="font-semibold text-xl">{t("title")}</h1>
				{/* <Can permission="users.create"><CreateUserDialog /></Can> */}
			</header>

			<UsersFilters params={list.params} onChange={list.setParams} />
			<UsersTable users={list.users} isLoading={list.isLoading} isValidating={list.isValidating} />
			{/* <Pagination page={list.params.page} pageCount={list.pageCount}
			      onChange={(page) => list.setParams({ page })} /> — components/ui/ */}
		</section>
	);
};
