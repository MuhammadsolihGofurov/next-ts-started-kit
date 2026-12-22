// Backend tayyor bo'lmaganda lokal ishlash uchun soxta Laravel-uslubidagi API.
// Ishga tushirish: `pnpm mock:backend`, .env.local da BACKEND_URL=http://127.0.0.1:4000/api
// Login: admin / admin (barcha ruxsatlar), viewer / viewer (faqat products.view)
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_PORT ?? 4000);
const PREFIX = "/api";

const ACCOUNTS = {
	admin: {
		id: 1,
		full_name: "Admin Adminov",
		permissions: ["users.view", "users.create", "products.view", "products.create"]
	},
	viewer: { id: 2, full_name: "Viewer Viewerov", permissions: ["products.view"] }
};

// docs/GUIDE.md dagi "Mahsulotlar" mashqi uchun
const PRODUCTS = Array.from({ length: 23 }, (_, index) => ({
	id: index + 1,
	name: `Mahsulot ${index + 1}`,
	price: (index + 1) * 15000,
	in_stock: index % 3 !== 0
}));

const paginate = (items, url) => {
	const perPage = Number(url.searchParams.get("per_page") ?? 20);
	const page = Number(url.searchParams.get("page") ?? 1);
	return {
		data: items.slice((page - 1) * perPage, page * perPage),
		current_page: page,
		last_page: Math.max(1, Math.ceil(items.length / perPage)),
		per_page: perPage,
		total: items.length
	};
};

const USERS = Array.from({ length: 57 }, (_, index) => ({
	id: index + 1,
	full_name: `Foydalanuvchi ${index + 1}`,
	username: `user${index + 1}`,
	phone: index % 3 === 0 ? null : `+99890${String(1000000 + index).slice(1)}`,
	is_active: index % 4 !== 0
}));

const sessions = new Map(); // token → username

const send = (response, status, body) => {
	response.writeHead(status, { "content-type": "application/json" });
	response.end(body === undefined ? "" : JSON.stringify(body));
};

const readJson = async (request) => {
	let raw = "";
	for await (const chunk of request) raw += chunk;
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
};

const getAccount = (request) => {
	const token = request.headers.authorization?.replace(/^Bearer\s+/i, "");
	const username = token ? sessions.get(token) : undefined;
	return username ? { token, username, ...ACCOUNTS[username] } : null;
};

const server = createServer(async (request, response) => {
	const url = new URL(request.url ?? "/", `http://${request.headers.host}`);
	if (!url.pathname.startsWith(PREFIX)) return send(response, 404, { message: "Not found" });
	const path = url.pathname.slice(PREFIX.length);

	if (request.method === "POST" && path === "/login") {
		const body = await readJson(request);
		const account = ACCOUNTS[body?.username];
		if (!account || body?.password !== body?.username) {
			return send(response, 422, {
				message: "Login yoki parol noto'g'ri.",
				errors: { username: ["Login yoki parol noto'g'ri."] }
			});
		}
		const token = randomUUID();
		sessions.set(token, body.username);
		return send(response, 200, { token, user: { id: account.id, full_name: account.full_name } });
	}

	const account = getAccount(request);
	if (!account) return send(response, 401, { message: "Unauthenticated." });

	if (request.method === "POST" && path === "/logout") {
		sessions.delete(account.token);
		return send(response, 204);
	}

	if (request.method === "GET" && path === "/me") {
		return send(response, 200, {
			user: { id: account.id, full_name: account.full_name, username: account.username, roles: [] },
			permissions: account.permissions
		});
	}

	if (request.method === "GET" && path === "/users") {
		if (!account.permissions.includes("users.view")) {
			return send(response, 403, { message: "Ruxsat yo'q." });
		}
		const search = (url.searchParams.get("search") ?? "").toLowerCase();
		const perPage = Number(url.searchParams.get("per_page") ?? 20);
		const page = Number(url.searchParams.get("page") ?? 1);
		const filtered = USERS.filter(
			(user) =>
				!search || user.full_name.toLowerCase().includes(search) || user.username.includes(search)
		);
		return send(response, 200, {
			data: filtered.slice((page - 1) * perPage, page * perPage),
			current_page: page,
			last_page: Math.max(1, Math.ceil(filtered.length / perPage)),
			per_page: perPage,
			total: filtered.length
		});
	}

	if (path === "/products") {
		const permission = request.method === "POST" ? "products.create" : "products.view";
		if (!account.permissions.includes(permission)) {
			return send(response, 403, { message: "Ruxsat yo'q." });
		}

		if (request.method === "GET") {
			const search = (url.searchParams.get("search") ?? "").toLowerCase();
			const filtered = PRODUCTS.filter(
				(product) => !search || product.name.toLowerCase().includes(search)
			);
			return send(response, 200, paginate(filtered, url));
		}

		if (request.method === "POST") {
			const body = await readJson(request);
			const name = typeof body?.name === "string" ? body.name.trim() : "";
			// Laravel kabi 422: maydon bo'yicha xatolar
			if (PRODUCTS.some((product) => product.name.toLowerCase() === name.toLowerCase())) {
				return send(response, 422, {
					message: "Bunday nomli mahsulot bor.",
					errors: { name: ["Bunday nomli mahsulot allaqachon mavjud."] }
				});
			}
			const product = {
				id: PRODUCTS.length + 1,
				name,
				price: Number(body?.price) || 0,
				in_stock: body?.in_stock === true
			};
			PRODUCTS.unshift(product);
			return send(response, 201, { data: product });
		}
	}

	return send(response, 404, { message: "Not found" });
});

server.listen(PORT, "127.0.0.1", () => {
	console.warn(`Mock backend: http://127.0.0.1:${PORT}${PREFIX}`);
});
