import { z } from "zod";

export type ValidationErrors = Record<string, string[]>;

interface ApiErrorInit {
	status: number; // 0 — tarmoq xatosi yoki timeout
	message: string;
	errors?: ValidationErrors;
	retryAfter?: number | null;
}

export class ApiError extends Error {
	override readonly name = "ApiError";
	readonly status: number;
	readonly errors: ValidationErrors;
	readonly retryAfter: number | null;

	constructor({ status, message, errors = {}, retryAfter = null }: ApiErrorInit) {
		super(message);
		this.status = status;
		this.errors = errors;
		this.retryAfter = retryAfter;
	}
}

// Backend xatolari har xil shaklda bo'lishi mumkin ({ message }, { error }, { errors: {...} }).
// Har bir maydon alohida .catch — bittasi buzuq bo'lsa ham qolganlari o'qiladi.
const errorBodySchema = z.object({
	message: z.string().optional().catch(undefined),
	error: z.string().optional().catch(undefined),
	errors: z.record(z.string(), z.array(z.string())).optional().catch(undefined)
});

export const apiErrorFromBody = (
	status: number,
	body: unknown,
	retryAfterHeader: string | null
) => {
	const parsed = errorBodySchema.safeParse(body);
	const data = parsed.success ? parsed.data : {};
	const retryAfter = retryAfterHeader ? Number.parseInt(retryAfterHeader, 10) : Number.NaN;

	return new ApiError({
		status,
		message: data.message ?? data.error ?? "",
		errors: data.errors ?? {},
		retryAfter: Number.isFinite(retryAfter) ? retryAfter : null
	});
};

export const parseJson = (text: string): unknown => {
	if (!text) return null;
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
};
