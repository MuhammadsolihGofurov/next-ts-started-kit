import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// globals: false bo'lgani uchun Testing Library avtomatik tozalamaydi
afterEach(() => {
	cleanup();
});
