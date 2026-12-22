import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const withAlpha = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

const config = {
	content: ["./src/**/*.{ts,tsx}"],
	darkMode: "class",
	future: {
		// Sensorli ekranlarda hover "yopishib" qolmaydi
		hoverOnlyWhenSupported: true
	},
	theme: {
		extend: {
			fontFamily: {
				sans: ["var(--font-brand)", ...defaultTheme.fontFamily.sans]
			},
			colors: {
				background: withAlpha("--color-background"),
				foreground: withAlpha("--color-foreground"),
				muted: withAlpha("--color-muted"),
				border: withAlpha("--color-border"),
				primary: {
					DEFAULT: withAlpha("--color-primary"),
					foreground: withAlpha("--color-primary-foreground")
				},
				danger: withAlpha("--color-danger")
			}
		}
	},
	plugins: []
} satisfies Config;

export default config;
