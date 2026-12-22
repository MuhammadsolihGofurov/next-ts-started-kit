// BFF proxy: cookie'dagi token → Authorization header
import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { BFF_TIMEOUT_MS } from "@/config/api";
import { AUTH_COOKIE } from "@/config/auth";
import { getServerEnv } from "@/env/server";
import { getExpiredAuthCookieOptions } from "@/services/bff/auth-cookie";
import { buildBackendHeaders } from "@/services/bff/backend-headers";
import { isSameOrigin } from "@/services/bff/is-same-origin";

interface RouteContext {
	params: Promise<{ path: string[] }>;
}

const SAFE_METHODS = new Set(["GET", "HEAD"]);
// Node fetch javobni o'zi decompress qiladi — bu headerlar qolsa brauzer javobni buzilgan deb o'qiydi.
// set-cookie: backend cookie'lari bizning domenga tushmaydi (auth token orqali).
const STRIPPED_RESPONSE_HEADERS = [
	"content-encoding",
	"content-length",
	"transfer-encoding",
	"connection",
	"keep-alive",
	"set-cookie"
];

async function handler(request: NextRequest, { params }: RouteContext) {
	const isSafeMethod = SAFE_METHODS.has(request.method);
	if (!isSafeMethod && !isSameOrigin(request)) {
		return NextResponse.json({ message: "Forbidden" }, { status: 403 });
	}

	const { path } = await params;
	// /api/backend/../admin kabi yo'llar BACKEND_URL prefiksidan chiqib ketmasin
	if (path.some((segment) => segment === "." || segment === ".." || segment.includes("\\"))) {
		return NextResponse.json({ message: "Bad request" }, { status: 400 });
	}

	const token = request.cookies.get(AUTH_COOKIE)?.value;
	const target = new URL(`${getServerEnv().BACKEND_URL}/${path.map(encodeURIComponent).join("/")}`);
	target.search = request.nextUrl.search;

	const headers = buildBackendHeaders(request, token);
	const contentLength = request.headers.get("content-length");
	if (contentLength) headers.set("content-length", contentLength);

	const init: RequestInit & { duplex?: "half" } = {
		method: request.method,
		headers,
		cache: "no-store",
		redirect: "manual", // backend redirect'i token bilan begona hostga ergashmasin
		// Foydalanuvchi sahifani yopsa — backend so'rovi ham to'xtaydi
		signal: AbortSignal.any([request.signal, AbortSignal.timeout(BFF_TIMEOUT_MS)])
	};
	if (!isSafeMethod && request.body) {
		init.body = request.body; // stream: 50 MB fayl xotiraga to'liq yuklanmaydi
		init.duplex = "half";
	}

	let backendResponse: Response;
	try {
		backendResponse = await fetch(target, init);
	} catch (error) {
		const isTimeout = error instanceof DOMException && error.name === "TimeoutError";
		return NextResponse.json(
			{ message: isTimeout ? "Backend timeout" : "Backend unavailable" },
			{ status: isTimeout ? 504 : 502 }
		);
	}

	const responseHeaders = new Headers(backendResponse.headers);
	for (const name of STRIPPED_RESPONSE_HEADERS) responseHeaders.delete(name);

	const response = new NextResponse(backendResponse.body, {
		status: backendResponse.status,
		headers: responseHeaders
	});
	if (backendResponse.status === 401) {
		response.cookies.set(AUTH_COOKIE, "", getExpiredAuthCookieOptions());
	}
	return response;
}

export {
	handler as DELETE,
	handler as GET,
	handler as HEAD,
	handler as PATCH,
	handler as POST,
	handler as PUT
};
