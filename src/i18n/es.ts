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
	projects: {
		heading: "Artículos sobre mis proyectos",
		featured: "Artículo destacado",
		read: "Leer artículo",
		redis: {
			title: "Construyendo un clon de Redis en Go",
			summary:
				"Desarrollé una base de datos en memoria desde cero. Te muestro cómo recibe un comando por TCP, lo decodifica con el protocolo RESP y lo ejecuta.",
		},
		monkey: {
			title: "Construyendo el lenguaje de programación Monkey",
			summary:
				"Una introducción a Monkey, un lenguaje de programación que construí desde cero.",
		},
		monkeyPreview:
			"Monkey calcula fibonacci(10) sumando fibonacci(9) y fibonacci(8). El resultado es 34 más 21, es decir, 55.",
		learning: {
			title: "My Learning",
			summary:
				"Desarrollé una plataforma para que los colegios de mi región puedan registrar notas y generar boletines al instante. Antes, ingresar las notas tomaba un día por materia. Ahora toma alrededor de una hora para todas.",
		},
	},
	about: {
		headline: "El fan n.º 1 de Go (no oficial)",
		heading: "Sobre mí",
	},
	experience: {
		heading: "Experiencia",
		framework: "Forward Deployed Engineer en Framework",
		freelance: "Desarrollador de software independiente",
		tutor: "Tutor particular de programación",
		present: "Actualidad",
	},
} satisfies typeof en;
