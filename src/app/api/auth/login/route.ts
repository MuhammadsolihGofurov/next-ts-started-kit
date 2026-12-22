import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AUTH_TIMEOUT_MS } from "@/config/api";
import { AUTH_COOKIE, BACKEND_AUTH_PATHS } from "@/config/auth";
import { getServerEnv } from "@/env/server";
import { getAuthCookieOptions } from "@/services/bff/auth-cookie";
import { buildBackendHeaders } from "@/services/bff/backend-headers";
import { isSameOrigin } from "@/services/bff/is-same-origin";

const loginBodySchema = z.object({
	username: z.string().min(1).max(100),
	password: z.string().min(1).max(200)
});

// Token majburiy, qolgan maydonlar (user, permissions, ...) o'zgarishsiz qaytadi
const loginResponseSchema = z.looseObject({ token: z.string().min(1) });

export async function POST(request: NextRequest) {
	if (!isSameOrigin(request)) {
		return NextResponse.json({ message: "Forbidden" }, { status: 403 });
	}

	const body = loginBodySchema.safeParse(await request.json().catch(() => null));
	if (!body.success) {
		return NextResponse.json({ message: "Invalid request" }, { status: 400 });
	}

	const headers = buildBackendHeaders(request);
	headers.set("content-type", "application/json");
	headers.set("accept", "application/json");

	let backendResponse: Response;
	try {
		backendResponse = await fetch(`${getServerEnv().BACKEND_URL}${BACKEND_AUTH_PATHS.login}`, {
			method: "POST",
			headers,
			body: JSON.stringify(body.data),
			cache: "no-store",
			signal: AbortSignal.timeout(AUTH_TIMEOUT_MS)
		});
	} catch {
		// Backend o'chiq/timeout — 500 emas, client "server bilan aloqa yo'q" ko'rsatadi
		return NextResponse.json({ message: "" }, { status: 502 });
	}
	const data: unknown = await backendResponse.json().catch(() => null);

	// 422/403/429 — backend javobi o'zgarishsiz (forma xatolari uchun)
	if (!backendResponse.ok) {
		const retryAfter = backendResponse.headers.get("retry-after");
		return NextResponse.json(data, {
			status: backendResponse.status,
			headers: retryAfter ? { "retry-after": retryAfter } : undefined
		});
	}

	const parsed = loginResponseSchema.safeParse(data);
	if (!parsed.success) {
		return NextResponse.json({ message: "Unexpected backend response" }, { status: 502 });
	}

	const { token, ...rest } = parsed.data;
	const response = NextResponse.json(rest); // token brauzerga QAYTMAYDI
	response.cookies.set(AUTH_COOKIE, token, getAuthCookieOptions());
	return response;
}
