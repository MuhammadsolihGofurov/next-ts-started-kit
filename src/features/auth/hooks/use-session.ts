import useSWR from "swr";
import { BACKEND_AUTH_PATHS } from "@/config/auth";
import type { ApiError } from "@/services/http/api-error";
import { fetchSession } from "../api";
import type { Session } from "../session";

export const SESSION_KEY = BACKEND_AUTH_PATHS.me;

// Boshlang'ich qiymat serverdan keladi (SessionProvider) — mount'da qayta so'rov yuborilmaydi
export const useSession = () =>
	useSWR<Session | null, ApiError>(SESSION_KEY, fetchSession, {
		revalidateOnMount: false,
		revalidateOnFocus: false,
		dedupingInterval: 60_000
	});
