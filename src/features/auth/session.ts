// /me javobini backend'ga moslaydigan YAGONA joy.
// Server ham, client ham ishlatadi: bu faylga client yoki server-only import qo'shilmaydi.
import { z } from "zod";

export interface Session {
	user: { id: number; fullName: string; username: string | null };
	permissions: string[];
}

// Namuna: { user: { id, full_name, username, roles: [{ permissions: [{ name }] }] }, permissions?: [] }
// Ba'zi backend'lar { data: { user, ... } } ichida qaytaradi — ikkalasi ham qabul qilinadi.
const meSchema = z.object({
	user: z.object({
		id: z.number(),
		full_name: z.string(),
		username: z.string().nullable().optional(),
		roles: z
			.array(z.object({ permissions: z.array(z.object({ name: z.string() })).catch([]) }))
			.optional()
			.catch([])
	}),
	permissions: z.array(z.string()).optional().catch(undefined)
});

const unwrap = (data: unknown) =>
	typeof data === "object" && data !== null && "data" in data && !("user" in data)
		? data.data
		: data;

export const toSession = (data: unknown): Session | null => {
	const parsed = meSchema.safeParse(unwrap(data));
	if (!parsed.success) return null;

	const { user, permissions = [] } = parsed.data;
	const rolePermissions = (user.roles ?? []).flatMap((role) =>
		role.permissions.map(({ name }) => name)
	);

	return {
		user: { id: user.id, fullName: user.full_name, username: user.username ?? null },
		permissions: [...new Set([...permissions, ...rolePermissions])]
	};
};

export const hasPermission = (session: Session | null, permission: string) =>
	session?.permissions.includes(permission) ?? false;
