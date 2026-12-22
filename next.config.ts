import bundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === "true" });

const isProduction = process.env.NODE_ENV === "production";

const securityHeaders = [
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "X-Frame-Options", value: "DENY" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{ key: "Permissions-Policy", value: "camera=(), geolocation=(), payment=()" }
];

const nextConfig: NextConfig = {
	// Server (GitLab) build'i uchun. Vercel o'z formatini ishlatadi, shuning uchun shartli.
	output: process.env.BUILD_STANDALONE === "true" ? "standalone" : undefined,
	reactStrictMode: true,
	poweredByHeader: false,
	// Oldida nginx gzip/brotli qilsa — false qiling (CPU ikki marta sarflanmasin)
	compress: true,
	productionBrowserSourceMaps: false,
	compiler: {
		// Production'da console.log olib tashlanadi (token/ma'lumot tasodifan log bo'lmasin)
		removeConsole: isProduction ? { exclude: ["error", "warn"] } : false
	},
	images: {
		formats: ["image/avif", "image/webp"],
		minimumCacheTTL: 60 * 60 * 24 * 30
		// remotePatterns: [{ protocol: "https", hostname: "cdn.example.uz" }]
	},
	experimental: {
		// lucide-react default ro'yxatda bor; boshqa ko'p eksportli kutubxonalarni shu yerga qo'shing
		optimizePackageImports: ["lucide-react"]
	},
	async headers() {
		return [{ source: "/:path*", headers: securityHeaders }];
	}
};

export default withBundleAnalyzer(withNextIntl(nextConfig));
