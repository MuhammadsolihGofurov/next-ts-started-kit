"use client";

import { useTranslations } from "next-intl";
import type messages from "@/messages/uz.json";

type ValidationKey = keyof (typeof messages)["validation"];

interface FormFieldErrorProps {
	error?: { type?: string | number; message?: string };
}

export const FormFieldError = ({ error }: FormFieldErrorProps) => {
	const t = useTranslations("validation");
	if (!error?.message) return null;

	// server — backend'dan tayyor tarjimada keladi; client (zod) — validation.* kaliti (8.1 qoidasi).
	// Kalit noto'g'ri bo'lsa (schema'da tarjimasiz xabar) — matnning o'zi ko'rsatiladi.
	const isValidationKey = t.has(error.message as ValidationKey); // `as`: t.has ixtiyoriy satrni tekshiradi
	const text =
		error.type === "server" || !isValidationKey ? error.message : t(error.message as ValidationKey);

	return (
		<p role="alert" className="text-danger text-sm">
			{text}
		</p>
	);
};
