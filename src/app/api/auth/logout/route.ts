import { type NextRequest, NextResponse } from "next/server";
import { AUTH_TIMEOUT_MS } from "@/config/api";
import { AUTH_COOKIE, BACKEND_AUTH_PATHS } from "@/config/auth";
import { getServerEnv } from "@/env/server";
import { getExpiredAuthCookieOptions } from "@/services/bff/auth-cookie";
import { buildBackendHeaders } from "@/services/bff/backend-headers";
import { isSameOrigin } from "@/services/bff/is-same-origin";

export async function POST(request: NextRequest) {
	if (!isSameOrigin(request)) {
		return NextResponse.json({ message: "Forbidden" }, { status: 403 });
	}

	const token = request.cookies.get(AUTH_COOKIE)?.value;

	// Token backend'da ham bekor qilinadi — o'g'irlangan nusxa ishlamay qoladi.
	// Backend javob bermasa ham foydalanuvchi baribir chiqariladi.
	if (token) {
		await fetch(`${getServerEnv().BACKEND_URL}${BACKEND_AUTH_PATHS.logout}`, {
			method: "POST",
			headers: buildBackendHeaders(request, token),
			cache: "no-store",
			signal: AbortSignal.timeout(AUTH_TIMEOUT_MS)
		}).catch(() => undefined);
	}

	const response = new NextResponse(null, { status: 204 });
	response.cookies.set(AUTH_COOKIE, "", getExpiredAuthCookieOptions());
	return response;
}
