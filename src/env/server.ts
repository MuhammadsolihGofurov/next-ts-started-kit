import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
	// Oxiridagi "/" olib tashlanadi: `${BACKEND_URL}/users` da "//users" bo'lmasin
	BACKEND_URL: z.url().transform((value) => value.replace(/\/+$/, "")),
	COOKIE_SECURE: z
		.enum(["true", "false"])
		.default("true")
		.transform((value) => value === "true")
});

type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

// Lazy: `next build` paytida BACKEND_URL bo'lmasa ham build yiqilmaydi — qiymat runtime'da beriladi
export const getServerEnv = (): ServerEnv => {
	cachedEnv ??= serverEnvSchema.parse(process.env);
	return cachedEnv;
};
