import { z } from "zod";
import { type User, useUsers } from "@/api/users";
import { listParamsSchema } from "@/constants/search-params";
import { useSearchState } from "@/hooks/use-search-state";

const usersSearchSchema = listParamsSchema.extend({
	is_active: z.enum(["0", "1"]).optional().catch(undefined)
});

export type UsersSearch = z.infer<typeof usersSearchSchema>;

// `data?.items ?? []` har renderda yangi massiv beradi → jadval qayta hisoblaydi. Barqaror havola:
const EMPTY_USERS: User[] = [];

export const useUsersList = () => {
	const [params, setParams] = useSearchState(usersSearchSchema);

	const { data, error, isLoading, isValidating, mutate } = useUsers({
		page: params.page,
		per_page: params.per_page,
		search: params.search || undefined,
		is_active: params.is_active
	});

	return {
		params,
		setParams,
		users: data?.items ?? EMPTY_USERS,
		total: data?.total ?? 0,
		pageCount: data?.pageCount ?? 1,
		error,
		isLoading,
		isValidating,
		retry: () => mutate()
	};
};
