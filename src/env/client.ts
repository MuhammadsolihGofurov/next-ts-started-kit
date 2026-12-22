import { z } from "zod";

const clientEnvSchema = z.object({
	NEXT_PUBLIC_APP_NAME: z.string().min(1).default("CRM")
});

// NEXT_PUBLIC_* faqat STATIK yozilganda bundle'ga qo'yiladi: process.env[key] ishlamaydi
export const clientEnv = clientEnvSchema.parse({
	NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || undefined
});
