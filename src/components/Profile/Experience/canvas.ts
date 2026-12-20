import { Life } from "@/components/Life/life";
import { type Pattern, parseRle } from "@/components/Life/parser";
import beehive from "./Games/beehive.rle?raw";
import block from "./Games/block.rle?raw";
import ship from "./Games/lightweight-spaceship.rle?raw";

const patterns = { ship, beehive, block };
export type Marker = keyof typeof patterns;

const generationDelay = 500;
const shipPeriod = 4;
const shipCellSize = 12;
const stillLifeCellSize = 16;

export class TimelineCanvas {
	static mount(canvas: HTMLCanvasElement) {
		const context = canvas.getContext("2d");
		const marker = canvas.dataset.lifeMarker as Marker;
		if (!context || !patterns[marker]) return;

		const renderer = new TimelineCanvas(context);
		const pattern = parseRle(patterns[marker]);
		if (marker === "ship") {
			renderer.play(renderer.shipFrames(pattern));
		} else {
			context.fill(renderer.frame(pattern.liveCells, stillLifeCellSize));
		}
	}

	private constructor(private readonly context: CanvasRenderingContext2D) {
		context.fillStyle = getComputedStyle(context.canvas).color;
	}

	private frame(cells: Pattern["liveCells"], cellSize: number) {
		const path = new Path2D();
		const { canvas } = this.context;
		// Center each phase independently so the ship never travels up the timeline.
		const xs = cells.map(([x]) => x);
		const ys = cells.map(([, y]) => y);
		const centerX = (Math.min(...xs) + Math.max(...xs) + 1) / 2;
		const centerY = (Math.min(...ys) + Math.max(...ys) + 1) / 2;
		const gap = cellSize / 4;
		const size = cellSize - gap;

		for (const [x, y] of cells) {
			path.rect(
				Math.round(canvas.width / 2 + (x - centerX) * cellSize + gap / 2),
				Math.round(canvas.height / 2 + (y - centerY) * cellSize + gap / 2),
				size,
				size,
			);
		}
		return path;
	}

	private shipFrames(pattern: Pattern) {
		// Keep room for births outside the RLE bounds during one period.
		const padding = shipPeriod;
		const life = new Life(
			pattern.width + padding * 2,
			pattern.height + padding * 2,
		);
		for (const [x, y] of pattern.liveCells) life.add(x + padding, y + padding);

		const frames = [this.frame(pattern.liveCells, shipCellSize)];
		while (frames.length < shipPeriod) {
			life.step();
			const cells: [number, number][] = [];
			for (let y = 0; y < life.height; y++) {
				for (let x = 0; x < life.width; x++) {
					if (life.alive(x, y)) cells.push([x, y]);
				}
			}
			frames.push(this.frame(cells, shipCellSize));
		}
		return frames;
	}

	private play(frames: Path2D[]) {
		const { canvas } = this.context;
		let phase = 0;
		let visible = false;
		let timer: number | undefined;
		const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
		const render = () => {
			this.context.clearRect(0, 0, canvas.width, canvas.height);
			this.context.fill(frames[phase]);
		};

		const syncPlayback = () => {
			window.clearInterval(timer);
			if (!visible || document.hidden || reducedMotion.matches) return;
			timer = window.setInterval(() => {
				phase = (phase + 1) % frames.length;
				render();
			}, generationDelay);
		};

		render();
		reducedMotion.addEventListener("change", syncPlayback);
		document.addEventListener("visibilitychange", syncPlayback);
		new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			syncPlayback();
		}).observe(canvas);
	}
}
