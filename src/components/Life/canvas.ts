import { Life } from "./life";
import type { Pattern } from "./parser";

const maxCellSize = 16;
const generationDelay = 200;
const editFeedbackDuration = 300;
const maxPixelRatio = 2;
type Cell = { x: number; y: number };
const arrowOffsets: Record<string, readonly [number, number] | undefined> = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
};

export class Canvas {
	private readonly desktop = matchMedia("(min-width: 48rem)");
	private readonly reducedMotion = matchMedia(
		"(prefers-reduced-motion: reduce)",
	);
	private readonly line: string;
	private readonly ink: string;
	private readonly cellColor: string;
	private playing = !this.reducedMotion.matches;
	private visible = false;
	private timer: number | undefined;
	private feedbackTimer: number | undefined;
	private life = new Life(1, 1);
	private cellSize = maxCellSize;
	private hover: Cell | undefined;
	private edited: Cell | undefined;
	private cursor: Cell | undefined;
	private pointerStart: Cell | undefined;

	static mount(board: HTMLCanvasElement, pattern: Pattern) {
		const context = board.getContext("2d");
		const hero = board.parentElement;
		const controls = hero?.querySelector<HTMLElement>("[data-life-controls]");
		const play = controls?.querySelector<HTMLButtonElement>("[data-life-play]");
		const reset =
			controls?.querySelector<HTMLButtonElement>("[data-life-reset]");
		if (!context || !hero || !controls || !play || !reset) return;

		const canvas = new Canvas(
			board,
			context,
			play,
			getComputedStyle(hero),
			pattern,
		);
		canvas.bindControls(reset);
		canvas.resize();
		canvas.syncPlayback();
		board.tabIndex = 0;
		controls.hidden = false;
	}

	private constructor(
		private readonly board: HTMLCanvasElement,
		private readonly ctx: CanvasRenderingContext2D,
		private readonly playButton: HTMLButtonElement,
		palette: CSSStyleDeclaration,
		private readonly pattern: Pattern,
	) {
		this.line = palette.getPropertyValue("--color-life-grid");
		this.ink = palette.getPropertyValue("--color-life-ink");
		this.cellColor = palette.getPropertyValue("--color-life-cell");
	}

	private visibleOrigin(): Cell {
		return this.desktop.matches
			? { x: Math.floor(this.life.width * 0.65), y: 0 }
			: { x: 0, y: Math.floor(this.life.height * 0.8) };
	}

	private seed() {
		this.life.clear();
		const { width, height, liveCells } = this.pattern;
		const left = this.desktop.matches ? Math.floor(this.life.width / 2) : 0;
		const top = this.desktop.matches ? 0 : Math.floor(this.life.height * 0.55);
		const x = Math.max(
			0,
			left + Math.floor((this.life.width - left - width) / 2),
		);
		const y = Math.max(
			0,
			top + Math.floor((this.life.height - top - height) / 2),
		);
		for (const [dx, dy] of liveCells) this.life.add(x + dx, y + dy);
	}

	private render() {
		const { cellSize } = this;
		const width = this.life.width * cellSize;
		const height = this.life.height * cellSize;
		this.ctx.clearRect(0, 0, width, height);
		this.ctx.strokeStyle = this.line;
		this.ctx.lineWidth = 1;
		this.ctx.beginPath();
		for (let x = 0.5; x < width; x += cellSize) {
			this.ctx.moveTo(x, 0);
			this.ctx.lineTo(x, height);
		}
		for (let y = 0.5; y < height; y += cellSize) {
			this.ctx.moveTo(0, y);
			this.ctx.lineTo(width, y);
		}
		this.ctx.stroke();

		this.ctx.fillStyle = this.cellColor;
		for (let y = 0; y < this.life.height; y++) {
			for (let x = 0; x < this.life.width; x++) {
				if (this.life.alive(x, y))
					this.ctx.fillRect(
						x * cellSize + 2,
						y * cellSize + 2,
						cellSize - 3,
						cellSize - 3,
					);
			}
		}

		this.ctx.strokeStyle = this.ink;
		for (const point of [this.hover, this.edited, this.cursor]) {
			if (point)
				this.ctx.strokeRect(
					point.x * cellSize + 1.5,
					point.y * cellSize + 1.5,
					cellSize - 2,
					cellSize - 2,
				);
		}
	}

	private resize() {
		const width = this.board.clientWidth;
		const height = this.board.clientHeight;
		if (!width || !height) return;
		const scale = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
		this.board.width = Math.round(width * scale);
		this.board.height = Math.round(height * scale);
		this.ctx.setTransform(
			this.board.width / width,
			0,
			0,
			this.board.height / height,
			0,
			0,
		);
		const patternWidth = this.desktop.matches ? width * 0.5 : width;
		const patternHeight = this.desktop.matches ? height : height * 0.45;
		this.cellSize = Math.max(
			4,
			Math.min(
				maxCellSize,
				Math.floor(
					Math.min(
						patternWidth / (this.pattern.width + 2),
						patternHeight / (this.pattern.height + 2),
					),
				),
			),
		);
		const columns = Math.ceil(width / this.cellSize);
		const rows = Math.ceil(height / this.cellSize);
		if (this.life.width !== columns || this.life.height !== rows) {
			const previous = this.life;
			this.life = new Life(columns, rows);
			if (previous.width === 1 && previous.height === 1) {
				this.seed();
			} else {
				for (let y = 0; y < Math.min(rows, previous.height); y++) {
					for (let x = 0; x < Math.min(columns, previous.width); x++) {
						if (previous.alive(x, y)) this.life.add(x, y);
					}
				}
			}
			this.hover = this.edited = undefined;
			if (this.cursor) this.cursor = this.visibleOrigin();
		}
		this.render();
	}

	private syncPlayback() {
		window.clearInterval(this.timer);
		this.playButton.textContent = this.playing ? "Pause" : "Play";
		if (!this.playing || !this.visible || document.hidden) return;
		this.timer = window.setInterval(() => {
			this.life.step();
			this.render();
		}, generationDelay);
	}

	private toggleCell(point: Cell) {
		this.life.toggle(point.x, point.y);
		this.edited = point;
		window.clearTimeout(this.feedbackTimer);
		this.feedbackTimer = window.setTimeout(() => {
			this.edited = undefined;
			this.render();
		}, editFeedbackDuration);
		this.render();
	}

	private mouseCell(event: PointerEvent) {
		if (!this.desktop.matches || event.pointerType !== "mouse") return;
		const bounds = this.board.getBoundingClientRect();
		const x = Math.floor((event.clientX - bounds.left) / this.cellSize);
		const y = Math.floor((event.clientY - bounds.top) / this.cellSize);
		if (x >= 0 && x < this.life.width && y >= 0 && y < this.life.height)
			return { x, y };
	}

	private bindControls(resetButton: HTMLButtonElement) {
		this.board.addEventListener("pointermove", (event) => {
			const point = this.mouseCell(event);
			if (point?.x === this.hover?.x && point?.y === this.hover?.y) return;
			this.hover = point;
			this.board.style.cursor = this.hover ? "crosshair" : "";
			this.render();
		});

		this.board.addEventListener("pointerleave", () => {
			this.hover = this.pointerStart = undefined;
			this.render();
		});

		this.board.addEventListener("pointerdown", (event) => {
			if (event.button === 0) this.pointerStart = this.mouseCell(event);
		});

		this.board.addEventListener("pointerup", (event) => {
			const point = this.mouseCell(event);
			if (
				event.button === 0 &&
				point &&
				this.pointerStart &&
				point.x === this.pointerStart.x &&
				point.y === this.pointerStart.y
			)
				this.toggleCell(point);
			this.pointerStart = undefined;
		});

		this.board.addEventListener("focus", () => {
			this.cursor = this.visibleOrigin();
			this.render();
		});

		this.board.addEventListener("blur", () => {
			this.cursor = undefined;
			this.render();
		});

		this.board.addEventListener("keydown", (event) => {
			if (!this.cursor) return;
			if (event.key === " ") {
				event.preventDefault();
				if (!event.repeat) this.toggleCell(this.cursor);
				return;
			}

			const offset = arrowOffsets[event.key];
			if (!offset) return;
			event.preventDefault();
			this.cursor = {
				x: Math.min(
					this.life.width - 1,
					Math.max(0, this.cursor.x + offset[0]),
				),
				y: Math.min(
					this.life.height - 1,
					Math.max(0, this.cursor.y + offset[1]),
				),
			};
			this.render();
		});
		this.playButton.addEventListener("click", () => {
			this.playing = !this.playing;
			this.syncPlayback();
		});
		resetButton.addEventListener("click", () => {
			window.clearTimeout(this.feedbackTimer);
			this.edited = undefined;
			this.seed();
			this.render();
		});
		this.reducedMotion.addEventListener("change", () => {
			if (this.reducedMotion.matches) this.playing = false;
			this.syncPlayback();
		});
		document.addEventListener("visibilitychange", () => this.syncPlayback());
		new ResizeObserver(() => this.resize()).observe(this.board);
		new IntersectionObserver(([entry]) => {
			this.visible = entry.isIntersecting;
			this.syncPlayback();
		}).observe(this.board);
	}
}
