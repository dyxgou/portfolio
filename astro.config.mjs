// @ts-check
import { defineConfig, fontProviders } from "astro/config";

import tailwindcss from "@tailwindcss/vite";

import preact from "@astrojs/preact";

// https://astro.build/config
export default defineConfig({
	site: "https://alejandro.buzz",
	i18n: {
		defaultLocale: "en",
		locales: ["en", "es"],
		routing: { prefixDefaultLocale: false },
	},

	vite: {
		plugins: [tailwindcss()],
	},

	integrations: [preact()],

	fonts: [
		{
			provider: fontProviders.google(),
			name: "Fraunces",
			cssVariable: "--font-fraunces",
			weights: [300, 500],
			styles: ["normal"],
		},
		{
			provider: fontProviders.google(),
			name: "Inter",
			cssVariable: "--font-inter",
			weights: [400, 600],
			styles: ["normal"],
		},
		{
			provider: fontProviders.google(),
			name: "Source Code Pro",
			cssVariable: "--font-code",
			weights: [400],
			styles: ["normal"],
		},
	],
});
