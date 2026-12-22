import { BACKEND_AUTH_PATHS } from "@/config/auth";
import { appHttp, http } from "@/services/http/client";
import type { LoginFormValues } from "./schemas";
import { toSession } from "./session";

export const login = (body: LoginFormValues) =>
	appHttp.post<unknown>("/auth/login", { json: body });

export const logout = () => appHttp.post<null>("/auth/logout");

export const fetchSession = async () => toSession(await http.get<unknown>(BACKEND_AUTH_PATHS.me));
