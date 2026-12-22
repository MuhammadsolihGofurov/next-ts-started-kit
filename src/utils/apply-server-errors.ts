// Backend 422 xatolarini forma maydonlariga yozadi
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiError } from "@/services/http/api-error";

export const applyServerErrors = <T extends FieldValues>(
	error: ApiError,
	setError: UseFormSetError<T>,
	fields: readonly Path<T>[]
) => {
	let hasApplied = false;
	for (const field of fields) {
		const message = error.errors[field]?.[0];
		if (!message) continue;
		setError(field, { type: "server", message });
		hasApplied = true;
	}
	return hasApplied;
};
