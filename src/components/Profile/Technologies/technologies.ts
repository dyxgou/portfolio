export const technologies = [
	{
		name: "Go",
		icon: "golang",
		href: "https://go.dev/",
		project: "redis",
	},
	{
		name: "Fiber",
		icon: "fiber",
		href: "https://docs.gofiber.io/",
		project: "learning",
	},
	{
		name: "Laravel Go",
		icon: "laravel",
		href: "https://laravel.com/go",
	},
	{
		name: "Docker",
		icon: "docker",
		href: "https://www.docker.com/",
		project: "learning",
	},
	{
		name: "Linux",
		icon: "linux",
		href: "https://www.kernel.org/",
	},
	{
		name: "GitHub Actions",
		icon: "github",
		href: "https://docs.github.com/en/actions",
	},
	{
		name: "PostgreSQL",
		icon: "postgresql",
		href: "https://www.postgresql.org/",
	},
	{
		name: "Redis",
		icon: "redis",
		href: "https://redis.io/",
		project: "redis",
	},
	{
		name: "SQLite",
		icon: "sqlite",
		href: "https://sqlite.org/",
		project: "learning",
	},
	{
		name: "Astro",
		icon: "astro",
		href: "https://astro.build/",
	},
	{
		name: "Next.js",
		icon: "nextjs",
		href: "https://nextjs.org/",
	},
	{
		name: "Claude Code",
		icon: "claude",
		href: "https://claude.com/product/claude-code",
	},
	{
		name: "CodeRabbit",
		icon: "coderabbit",
		href: "https://www.coderabbit.ai/",
	},
	{
		name: "n8n",
		icon: "n8n",
		href: "https://n8n.io/",
	},
] as const;

export type TechnologyId = (typeof technologies)[number]["icon"];
