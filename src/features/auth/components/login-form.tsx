"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { FormFieldError } from "@/components/shared/form-field-error";
import { useErrorMessage } from "@/hooks/use-error-message";
import { useRouter } from "@/i18n/navigation";
import { ApiError } from "@/services/http/api-error";
import { applyServerErrors } from "@/utils/apply-server-errors";
import { getSafeRedirect } from "@/utils/get-safe-redirect";
import { login } from "../api";
import { LOGIN_FIELDS, type LoginFormValues, loginSchema } from "../schemas";

const DEFAULT_VALUES: LoginFormValues = { username: "", password: "" };

export const LoginForm = () => {
	const t = useTranslations("auth");
	const router = useRouter();
	const searchParams = useSearchParams();
	const getErrorMessage = useErrorMessage();

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting, isSubmitSuccessful }
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: DEFAULT_VALUES
	});

	const onSubmit = async (values: LoginFormValues) => {
		try {
			await login(values);
		} catch (error) {
			if (error instanceof ApiError && applyServerErrors(error, setError, LOGIN_FIELDS)) return;
			setError("root", { type: "server", message: getErrorMessage(error) });
			return;
		}
		// try'dan tashqarida: router xatosi "login xatosi" deb ko'rsatilmasin
		router.replace(getSafeRedirect(searchParams.get("next")));
	};

	// Muvaffaqiyatdan keyin navigatsiya tugaguncha tugma bloklangan qoladi (ikki marta bosilmasin)
	const isBusy = isSubmitting || (isSubmitSuccessful && !errors.root);

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="mx-auto grid w-full max-w-sm gap-4">
			<h1 className="font-semibold text-2xl">{t("title")}</h1>

			<div className="grid gap-1.5">
				<label htmlFor="username" className="font-medium text-sm">
					{t("username")}
				</label>
				<input
					id="username"
					autoComplete="username"
					autoCapitalize="none"
					spellCheck={false}
					aria-invalid={!!errors.username}
					className="h-10 rounded-md border border-border bg-background px-3"
					{...register("username")}
				/>
				<FormFieldError error={errors.username} />
			</div>

			<div className="grid gap-1.5">
				<label htmlFor="password" className="font-medium text-sm">
					{t("password")}
				</label>
				<input
					id="password"
					type="password"
					autoComplete="current-password"
					aria-invalid={!!errors.password}
					className="h-10 rounded-md border border-border bg-background px-3"
					{...register("password")}
				/>
				<FormFieldError error={errors.password} />
			</div>

			<FormFieldError error={errors.root} />

			<button
				type="submit"
				disabled={isBusy}
				className="h-10 rounded-md bg-primary font-medium text-primary-foreground disabled:opacity-60">
				{isBusy ? t("submitting") : t("submit")}
			</button>
		</form>
	);
};
