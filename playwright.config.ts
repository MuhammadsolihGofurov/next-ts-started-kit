import { defineConfig, devices } from "@playwright/test";

const PORT = 8080;
const isCI = !!process.env.CI;

export default defineConfig({
	testDir: "./tests/e2e",
	fullyParallel: true,
	retries: isCI ? 2 : 0,
	reporter: isCI ? "list" : "html",
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: "on-first-retry"
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	// Oldin `pnpm build` qilingan bo'lishi kerak. Standalone build bo'lsa — start:standalone
	webServer: {
		command: process.env.BUILD_STANDALONE === "true" ? "pnpm start:standalone" : "pnpm start",
		url: `http://localhost:${PORT}/uz/login`,
		reuseExistingServer: !isCI,
		timeout: 120_000,
		env: {
			PORT: String(PORT),
			// E2E'da backend bo'lmasligi mumkin — env sxemasi yiqilmasin
			BACKEND_URL: process.env.BACKEND_URL ?? "http://127.0.0.1:9",
			COOKIE_SECURE: "false"
		}
	}
});
