import { Inter } from "next/font/google";

// Vaqtinchalik brend font: Inter (lotin + kirill). `next/font/google` faylni BUILD paytida yuklab,
// o'zimizning `_next/static` dan beradi — runtime'da Google'ga so'rov ketmaydi.
// Build serverida internet bo'lmasa yoki brend font bo'lsa — local variantga o'ting:
//
// import localFont from "next/font/local";
// export const fontBrand = localFont({
// 	src: [
// 		{ path: "../assets/fonts/Brand-Regular.woff2", weight: "400", style: "normal" },
// 		{ path: "../assets/fonts/Brand-Medium.woff2", weight: "500", style: "normal" },
// 		{ path: "../assets/fonts/Brand-Bold.woff2", weight: "700", style: "normal" }
// 	],
// 	variable: "--font-brand",
// 	display: "swap",
// 	adjustFontFallback: "Arial"
// });
export const fontBrand = Inter({
	subsets: ["latin", "cyrillic"],
	variable: "--font-brand",
	display: "swap",
	// Font yuklanguncha zaxira shrift o'lchami moslanadi — matn "sakramaydi" (CLS = 0)
	adjustFontFallback: true
});
