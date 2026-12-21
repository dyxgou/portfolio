const learning = { title: "My Learning", href: "/projects/learning" };
const redis = { title: "Redis clone", href: "/projects/redis" };

export const technologies = [
	{
		name: "Go",
		icon: "golang",
		href: "https://go.dev/",
		description:
			"I’ve been writing Go for six years. When I wanted to know how Redis worked, I built my own in Go.",
		project: redis,
	},
	{
		name: "Fiber",
		icon: "fiber",
		href: "https://docs.gofiber.io/",
		description:
			"I used Fiber to build the HTTP API that teachers use to enter grades in My Learning.",
		project: learning,
	},
	{
		name: "Laravel Go",
		icon: "laravel",
		href: "https://laravel.com/go",
		description:
			"Laravel’s approach to routing, database models and background jobs, all in Go.",
	},
	{
		name: "Docker",
		icon: "docker",
		href: "https://www.docker.com/",
		description:
			"I packaged My Learning in a 30 MB image so schools could run it on the computers they already had.",
		project: learning,
	},
	{
		name: "Linux",
		icon: "linux",
		href: "https://www.kernel.org/",
		description:
			"The kernel that manages processes, memory and networking on Linux servers.",
	},
	{
		name: "GitHub Actions",
		icon: "github",
		href: "https://docs.github.com/en/actions",
		description:
			"Automated checks that build and test code on each pull request.",
	},
	{
		name: "PostgreSQL",
		icon: "postgresql",
		href: "https://www.postgresql.org/",
		description:
			"A relational database for applications where multiple users need to update the same data safely.",
	},
	{
		name: "Redis",
		icon: "redis",
		href: "https://redis.io/",
		description:
			"What happens after you type SET? I followed a command from the TCP connection to the data in memory.",
		project: redis,
	},
	{
		name: "SQLite",
		icon: "sqlite",
		href: "https://sqlite.org/",
		description:
			"Each school stores up to 100,000 grades in a single file. There’s no separate database server to maintain.",
		project: learning,
	},
	{
		name: "Astro",
		icon: "astro",
		href: "https://astro.build/",
		description:
			"I built this portfolio with Astro. The articles ship as HTML, while the Game of Life runs in your browser.",
	},
	{
		name: "Next.js",
		icon: "nextjs",
		href: "https://nextjs.org/",
		description:
			"I taught Next.js alongside React to show how a web application runs across the server and the browser.",
	},
	{
		name: "Claude Code",
		icon: "claude",
		href: "https://claude.com/product/claude-code",
		description:
			"An extra pair of eyes in the terminal. I still read and understand the code I ship.",
	},
	{
		name: "CodeRabbit",
		icon: "coderabbit",
		href: "https://www.coderabbit.ai/",
		description:
			"Automated pull request reviews that flag potential issues for a closer look.",
	},
	{
		name: "n8n",
		icon: "n8n",
		href: "https://n8n.io/",
		description:
			"A way to connect APIs and automate repetitive tasks without building a separate service for each one.",
	},
];
