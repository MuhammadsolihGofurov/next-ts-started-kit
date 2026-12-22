// Laravel uslubi: ids[]=1, items[0][id]=5, true → "1"
const isPrimitive = (value: unknown) => value === null || typeof value !== "object";

const appendValue = (formData: FormData, key: string, value: unknown) => {
	if (value == null) return;
	if (value instanceof Blob) {
		formData.append(key, value);
		return;
	}
	if (Array.isArray(value)) {
		value.forEach((item, index) => {
			appendValue(formData, isPrimitive(item) ? `${key}[]` : `${key}[${index}]`, item);
		});
		return;
	}
	if (value instanceof Date) {
		formData.append(key, value.toISOString());
		return;
	}
	if (typeof value === "boolean") {
		formData.append(key, value ? "1" : "0");
		return;
	}
	if (typeof value === "object") {
		for (const [childKey, childValue] of Object.entries(value)) {
			appendValue(formData, `${key}[${childKey}]`, childValue);
		}
		return;
	}
	formData.append(key, String(value));
};

export const toFormData = (body: Record<string, unknown>) => {
	const formData = new FormData();
	for (const [key, value] of Object.entries(body)) appendValue(formData, key, value);
	return formData;
};
