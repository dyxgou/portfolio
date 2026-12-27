import type { AstroInstance } from "astro";

const content = import.meta.glob<AstroInstance["default"]>("./*/*.astro", {
	eager: true,
	import: "default",
});

export function getExperienceContent(locale: string | undefined) {
	const component = (name: string) =>
		content[`./${locale}/${name}.astro`] ?? content[`./en/${name}.astro`];

	return {
		Framework: component("Framework"),
		Freelance: component("Freelance"),
		Tutor: component("Tutor"),
	};
}
