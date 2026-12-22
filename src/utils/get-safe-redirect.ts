// ?next=//evil.com kabi tashqi redirect'larni bloklaydi
export const getSafeRedirect = (value: string | null | undefined, fallback = "/") => {
	if (!value?.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
	// Brauzer tab/yangi qatorni olib tashlaydi: "/\t/evil.com" → "//evil.com"
	// biome-ignore lint/suspicious/noControlCharactersInRegex: boshqaruv belgilarini aynan ushlash uchun
	if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
	return value;
};
