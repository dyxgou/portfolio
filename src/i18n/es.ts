import type { en } from "./en";

export const es = {
	meta: {
		description:
			"Forward Deployed Engineer (FDE) en Colombia, especializado en Go, desarrollo backend y sistemas distribuidos. Me obsesiona entender cómo funcionan las cosas.",
		imageAlt:
			"Presentación del portafolio de Alejandro Páez con los logos de Astro, TypeScript y PostgreSQL.",
		locale: "es_CO",
	},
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
		replay: "Repetir",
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
	stack: {
		heading: "Mi stack tecnológico",
		drag: "Arrastra para girar",
		website: "Sitio web",
		redisClone: "Clon de Redis",
		previous: "Tecnología anterior",
		next: "Tecnología siguiente",
		pause: "Pausar la órbita",
		play: "Reanudar la órbita",
		descriptions: {
			golang:
				"Llevo seis años programando en Go. Cuando quise entender cómo funcionaba Redis, hice mi propia versión en Go.",
			fiber:
				"Con Fiber desarrollé la API HTTP que usan los profesores para registrar las notas en My Learning.",
			laravel:
				"Laravel Go lleva a Go la forma en que Laravel maneja las rutas, los modelos de datos y las tareas en segundo plano.",
			docker:
				"Empaqueté My Learning en una imagen de 30 MB para que los colegios pudieran usar los computadores que ya tenían.",
			linux:
				"El núcleo de Linux administra los procesos, la memoria y las conexiones de red del servidor.",
			github:
				"Con GitHub Actions puedo compilar el código y ejecutar las pruebas automáticamente en cada pull request.",
			postgresql:
				"Una base de datos relacional que permite que varios usuarios actualicen los mismos datos de forma segura.",
			redis:
				"¿Qué pasa cuando escribes SET? Seguí el recorrido del comando desde la conexión TCP hasta los datos en memoria.",
			sqlite:
				"Cada colegio guarda hasta 100.000 notas en un solo archivo, sin tener que mantener un servidor de bases de datos aparte.",
			astro:
				"Con Astro construí este portafolio. Los artículos llegan como HTML y el Juego de la Vida se ejecuta en tu navegador.",
			nextjs:
				"En mis clases usaba Next.js y React para explicar qué partes de una aplicación web se ejecutan en el servidor y cuáles en el navegador.",
			claude:
				"Un segundo par de ojos en la terminal. Aun así, me tomo el tiempo de leer y entender el código que entrego.",
			coderabbit:
				"Revisa los pull requests y señala posibles problemas para que pueda examinarlos con más detalle.",
			n8n: "Me permite conectar varias API y automatizar tareas repetitivas sin tener que desarrollar un servicio para cada una.",
		},
	},
	contact: {
		heading: "Contáctame",
		email: "Escríbeme",
		copy: "Copiar correo electrónico",
		copied: "Correo electrónico copiado",
		madeWith: "Hecho con",
		love: "amor",
		inspired: "e inspirado en John Horton Conway.",
	},
} satisfies typeof en;
