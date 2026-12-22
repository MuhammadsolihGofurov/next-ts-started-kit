import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import messages from "@/messages/uz.json";
import { ApiError } from "@/services/http/api-error";
import { login } from "../api";
import { LoginForm } from "./login-form";

// vi.mock yuqoriga ko'tariladi (hoist) — o'zgaruvchi vi.hoisted ichida e'lon qilinadi
const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("@/i18n/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("next=/users") }));
vi.mock("../api", () => ({ login: vi.fn() }));

const renderForm = () =>
	render(
		<NextIntlClientProvider locale="uz" messages={messages} timeZone="Asia/Tashkent">
			<LoginForm />
		</NextIntlClientProvider>
	);

const fillAndSubmit = async () => {
	await userEvent.type(screen.getByLabelText(messages.auth.username), "aziz");
	await userEvent.type(screen.getByLabelText(messages.auth.password), "secret");
	await userEvent.click(screen.getByRole("button", { name: messages.auth.submit }));
};

describe("LoginForm", () => {
	beforeEach(() => {
		vi.mocked(login).mockReset();
		replace.mockReset();
	});

	it("bo'sh forma yuborilmaydi", async () => {
		renderForm();
		await userEvent.click(screen.getByRole("button", { name: messages.auth.submit }));
		expect(await screen.findAllByRole("alert")).toHaveLength(2);
		expect(screen.getAllByText(messages.validation.required)).toHaveLength(2);
		expect(login).not.toHaveBeenCalled();
	});

	it("backend 422 xatosini maydon ostida ko'rsatadi", async () => {
		vi.mocked(login).mockRejectedValue(
			new ApiError({
				status: 422,
				message: "",
				errors: { username: ["Login yoki parol noto'g'ri."] }
			})
		);
		renderForm();
		await fillAndSubmit();
		expect(await screen.findByText("Login yoki parol noto'g'ri.")).toBeInTheDocument();
		expect(replace).not.toHaveBeenCalled();
	});

	it("tarmoq xatosida umumiy xabar ko'rsatadi", async () => {
		vi.mocked(login).mockRejectedValue(new ApiError({ status: 0, message: "" }));
		renderForm();
		await fillAndSubmit();
		expect(await screen.findByText(messages.errors.network)).toBeInTheDocument();
		expect(screen.getByRole("button", { name: messages.auth.submit })).toBeEnabled();
	});

	it("muvaffaqiyatli login'dan keyin ?next manziliga o'tadi", async () => {
		vi.mocked(login).mockResolvedValue({});
		renderForm();
		await fillAndSubmit();
		expect(replace).toHaveBeenCalledWith("/users");
	});
});
