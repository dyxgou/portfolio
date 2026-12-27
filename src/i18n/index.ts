import { en } from "./en";
import { es } from "./es";

export function getTranslations(locale: string | undefined) {
	return locale === "es" ? es : en;
}
