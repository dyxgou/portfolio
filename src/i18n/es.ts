import type { en } from "./en";

export const es = {
	hero: {
		greeting: "Hola, soy Alejandro.",
		description: "Me obsesiona entender cómo funcionan las cosas.",
		contact: "Contáctame",
		resume: "Hoja de vida",
		links: "Enlaces de perfil",
	},
	life: {
		pause: "Pausar",
		play: "Reanudar",
		reset: "Reiniciar",
		instructions: "Haz clic para activar o desactivar una célula.",
		keyboard:
			"Juego de la Vida. Usa las flechas para moverte y la barra espaciadora para activar o desactivar una célula.",
	},
} satisfies typeof en;
