// 1 fayl = 1 resurs: turlar → URL → kalit → fetcher → hook. Barrel (index.ts) yo'q.
import useSWR, { type SWRConfiguration } from "swr";
import useSWRMutation from "swr/mutation";
import type { ApiError } from "@/services/http/api-error";
import { http } from "@/services/http/client";
import type { ListParams, Paginated } from "@/types/api";
import { type RawPaginated, toPaginated } from "@/utils/to-paginated";

export interface User {
	id: number;
	full_name: string;
	username: string;
	phone: string | null;
	is_active: boolean;
}

export type UsersListParams = ListParams & {
	is_active?: "0" | "1";
};

export type CreateUserBody = {
	full_name: string;
	username: string;
	password: string;
	phone?: string;
	is_active: boolean;
};

export const usersUrl = "/users" as const;

// Kalitda barcha parametrlar — parametr o'zgarsa so'rov avtomatik qayta ketadi
export const usersKey = (params: UsersListParams) => [usersUrl, params] as const;

export const getUsers = async (params: UsersListParams) =>
	toPaginated(await http.get<RawPaginated<User>>(usersUrl, { params }));

export const createUser = (body: CreateUserBody) =>
	http.post<{ data: User }>(usersUrl, { json: body });

export const useUsers = (
	params: UsersListParams,
	config?: SWRConfiguration<Paginated<User>, ApiError>
) =>
	useSWR<Paginated<User>, ApiError, ReturnType<typeof usersKey>>(
		usersKey(params),
		([, keyParams]) => getUsers(keyParams),
		config
	);

// Chaqiruvchi: const { trigger, isMutating } = useCreateUser();
//              await trigger(values); await invalidate(usersUrl);
export const useCreateUser = () =>
	useSWRMutation<{ data: User }, ApiError, typeof usersUrl, CreateUserBody>(
		usersUrl,
		(_key, { arg }) => createUser(arg),
		// "/users" string kaliti hech bir useSWR'da yo'q — keraksiz revalidate o'chirilgan
		{ revalidate: false, populateCache: false }
	);
