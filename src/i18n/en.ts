import type { TechnologyId } from "@/components/Profile/Technologies/technologies";

export const en = {
	meta: {
		description:
			"Forward Deployed Engineer (FDE) based in Colombia, specializing in Go, backend development and distributed systems. Obsessed with how things work.",
		imageAlt:
			"Alejandro Páez’s portfolio introduction with the Astro, TypeScript and PostgreSQL logos.",
		locale: "en_US",
	},
	hero: {
		greeting: "Hey, I’m Alejandro.",
		description: "I’m obsessed with how things work.",
		contact: "Contact Me",
		resume: "Resume",
		links: "Profile links",
	},
	life: {
		pause: "Pause",
		play: "Play",
		reset: "Reset",
		replay: "Replay",
		instructions: "Click to toggle a cell.",
		keyboard:
			"Game of Life. Use the arrow keys to move and Space to toggle a cell.",
	},
	projects: {
		heading: "Project Articles",
		featured: "Featured Article",
		read: "Read article",
		redis: {
			title: "Building a Redis Clone in Go",
			summary:
				"I built an in-memory database from scratch. Follow a command from the TCP connection through RESP decoding and execution.",
		},
		monkey: {
			title: "Building the Monkey Programming Language",
			summary:
				"An introduction to Monkey, a programming language built from the ground up.",
		},
		monkeyPreview:
			"Monkey evaluates fibonacci(10) by adding fibonacci(9) and fibonacci(8). The result is 34 plus 21, or 55.",
		learning: {
			title: "My Learning",
			summary:
				"I built a platform that helps local schools manage grades and generate report cards instantly. It cut grade entry from a day per subject to about an hour for all subjects.",
		},
	},
	about: {
		headline: "Go’s unofficial No. 1 fan",
		heading: "About me",
	},
	experience: {
		heading: "Experience",
		framework: "Forward Deployed Engineer at Framework",
		freelance: "Freelance Software Developer",
		tutor: "Private Programming Tutor",
		present: "Present",
	},
	stack: {
		heading: "My stack",
		drag: "Drag to rotate",
		website: "Website",
		redisClone: "Redis clone",
		previous: "Previous technology",
		next: "Next technology",
		pause: "Pause orbit",
		play: "Play orbit",
		descriptions: {
			golang:
				"I’ve been writing Go for six years. When I wanted to know how Redis worked, I built my own in Go.",
			fiber:
				"I used Fiber to build the HTTP API that teachers use to enter grades in My Learning.",
			laravel:
				"Laravel’s approach to routing, database models and background jobs, all in Go.",
			docker:
				"I packaged My Learning in a 30 MB image so schools could run it on the computers they already had.",
			linux:
				"The kernel that manages processes, memory and networking on Linux servers.",
			github: "Automated checks that build and test code on each pull request.",
			postgresql:
				"A relational database for applications where multiple users need to update the same data safely.",
			redis:
				"What happens after you type SET? I followed a command from the TCP connection to the data in memory.",
			sqlite:
				"Each school stores up to 100,000 grades in a single file. There’s no separate database server to maintain.",
			astro:
				"I built this portfolio with Astro. The articles ship as HTML, while the Game of Life runs in your browser.",
			nextjs:
				"I taught Next.js alongside React to show how a web application runs across the server and the browser.",
			claude:
				"An extra pair of eyes in the terminal. I still read and understand the code I ship.",
			coderabbit:
				"Automated pull request reviews that flag potential issues for a closer look.",
			n8n: "A way to connect APIs and automate repetitive tasks without building a separate service for each one.",
		} satisfies Record<TechnologyId, string>,
	},
	contact: {
		heading: "Contact me",
		email: "Email me",
		copy: "Copy email address",
		copied: "Email address copied",
		madeWith: "Made with",
		love: "love",
		inspired: "and inspired by John Horton Conway.",
	},
};
