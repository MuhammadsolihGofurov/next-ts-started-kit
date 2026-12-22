import { z } from "zod";

// Xabarlar — `validation.*` tarjima kalitlari (FormFieldError tarjima qiladi)
export const loginSchema = z.object({
	username: z.string().trim().min(1, "required").max(100, "tooLong"),
	password: z.string().min(1, "required").max(200, "tooLong")
});

export type LoginFormValues = z.infer<typeof loginSchema>;

// Backend 422 xatolari faqat shu maydonlarga yoziladi
export const LOGIN_FIELDS = [
	"username",
	"password"
] as const satisfies readonly (keyof LoginFormValues)[];
