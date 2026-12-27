import { Life } from "./life";
import type { Pattern } from "./parser";

const maxCellSize = 16;
const editFeedbackDuration = 300;
const maxPixelRatio = 2;

const defaults = {
	editable: false,
	showGrid: false,
	gridPadding: 10,
	generationDelay: 200,
	visibilityThreshold: 0,
};

type CanvasOptions = typeof defaults;
type Cell = { x: number; y: number };
const arrowOffsets: Record<string, readonly [number, number] | undefined> = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
};

export class Canvas {
	// Matches the hero breakpoint in global.css.
	private readonly desktop = matchMedia("(min-width: 56.25rem)");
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
	private life: Life;
	private cellSize = maxCellSize;
	private pixelRatio = 1;
	private seedOrigin: Cell | undefined;
	private hover: Cell | undefined;
	private edited: Cell | undefined;
	private cursor: Cell | undefined;
	private pointerStart: Cell | undefined;

	static mount(
		id: string,
		pattern: Pattern,
		options: Partial<CanvasOptions> = {},
	) {
		const board = document.querySelector<HTMLCanvasElement>(
			`[data-life="${id}"]`,
		);
		const context = board?.getContext("2d");
		const container = board?.parentElement;
		const controls = document.querySelector<HTMLElement>(
			`[data-life-controls="${id}"]`,
		);
		const play = controls?.querySelector<HTMLButtonElement>("[data-life-play]");
		const reset =
			controls?.querySelector<HTMLButtonElement>("[data-life-reset]");
		if (!board || !context || !container || !controls || !play || !reset)
			return;

		const canvas = new Canvas(board, context, container, play, pattern, {
			...defaults,
			...options,
		});
		if (canvas.options.editable) canvas.bindEditing();
		canvas.bindPlayback(reset);
		canvas.resize();
		canvas.syncPlayback();
		controls.toggleAttribute("data-ready", true);
		return canvas;
	}

	private constructor(
		private readonly board: HTMLCanvasElement,
		private readonly ctx: CanvasRenderingContext2D,
		private readonly container: HTMLElement,
		private readonly playButton: HTMLButtonElement,
		private pattern: Pattern,
		private readonly options: CanvasOptions,
	) {
		this.life = new Life(pattern.width, pattern.height);
		const palette = getComputedStyle(board);
		this.cellColor = palette.color;
		this.line = palette.getPropertyValue("--color-life-grid");
		this.ink = palette.getPropertyValue("--color-life-ink");
	}

	setPattern(pattern: Pattern) {
		if (pattern === this.pattern) return;
		this.pattern = pattern;
		this.seedOrigin = undefined;
		this.resize();
	}

	private seed() {
		this.life.clear();
		if (!this.seedOrigin) return;
		for (const [x, y] of this.pattern.liveCells) {
			this.life.add(x + this.seedOrigin.x, y + this.seedOrigin.y);
		}
	}

	private drawGrid() {
		const { cellSize } = this;
		const width = this.life.width * cellSize;
		const height = this.life.height * cellSize;
		this.ctx.strokeStyle = this.line;
		this.ctx.lineWidth = Math.min(1, cellSize / 4);
		this.ctx.beginPath();
		for (let column = 0; column <= this.life.width; column++) {
			const x = column * cellSize;
			this.ctx.moveTo(x, 0);
			this.ctx.lineTo(x, height);
		}
		for (let row = 0; row <= this.life.height; row++) {
			const y = row * cellSize;
			this.ctx.moveTo(0, y);
			this.ctx.lineTo(width, y);
		}
		this.ctx.stroke();
	}

	private render() {
		const { cellSize, ctx, life, pixelRatio } = this;
		const { showGrid } = this.options;
		ctx.clearRect(0, 0, life.width * cellSize, life.height * cellSize);
		if (showGrid) this.drawGrid();

		// Snap small, gridless cells to device pixels so the letters stay sharp.
		const edge = (index: number) =>
			showGrid
				? index * cellSize
				: Math.round(index * cellSize * pixelRatio) / pixelRatio;
		const inset = showGrid ? Math.min(1.5, cellSize * 0.15) : 0;
		const gap = showGrid
			? 2 * inset
			: Math.floor((cellSize * pixelRatio) / 5) / pixelRatio;
		ctx.fillStyle = this.cellColor;
		for (let y = 0; y < life.height; y++) {
			const top = edge(y);
			const height = edge(y + 1) - top - gap;
			for (let x = 0; x < life.width; x++) {
				if (!life.alive(x, y)) continue;
				const left = edge(x);
				ctx.fillRect(
					left + inset,
					top + inset,
					edge(x + 1) - left - gap,
					height,
				);
			}
		}

		if (!this.options.editable) return;
		const fillSize = cellSize - gap;
		this.ctx.strokeStyle = this.ink;
		for (const point of [this.hover, this.edited, this.cursor]) {
			if (point)
				this.ctx.strokeRect(
					point.x * cellSize + inset,
					point.y * cellSize + inset,
					fillSize,
					fillSize,
				);
		}
	}

	private resize() {
		const width = this.container.clientWidth;
		const height = this.container.clientHeight;
		if (!width || !height) return;
		const { gridPadding } = this.options;
		const minColumns = this.pattern.width + gridPadding;
		const minRows = this.pattern.height + gridPadding;
		this.cellSize = Math.min(maxCellSize, width / minColumns, height / minRows);

		const columns = Math.ceil(width / this.cellSize);
		const rows = Math.ceil(height / this.cellSize);
		this.resizeLife(columns, rows, {
			x: Math.floor((columns - this.pattern.width) / 2),
			y: Math.floor((rows - this.pattern.height) / 2),
		});

		const scale = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
		this.board.width = Math.round(width * scale);
		this.board.height = Math.round(height * scale);
		this.pixelRatio = this.board.width / width;
		this.ctx.setTransform(
			this.pixelRatio,
			0,
			0,
			this.board.height / height,
			0,
			0,
		);
		this.hover = this.pointerStart = undefined;
		this.render();
	}

	private resizeLife(columns: number, rows: number, origin: Cell) {
		const previousOrigin = this.seedOrigin;
		this.seedOrigin = origin;
		if (!previousOrigin) {
			this.life = new Life(columns, rows);
			this.seed();
			return;
		}

		const dx = origin.x - previousOrigin.x;
		const dy = origin.y - previousOrigin.y;
		if (
			columns === this.life.width &&
			rows === this.life.height &&
			dx === 0 &&
			dy === 0
		)
			return;

		const previous = this.life;
		this.life = new Life(columns, rows);
		for (
			let y = Math.max(0, -dy);
			y < Math.min(previous.height, rows - dy);
			y++
		) {
			for (
				let x = Math.max(0, -dx);
				x < Math.min(previous.width, columns - dx);
				x++
			) {
				if (previous.alive(x, y)) this.life.add(x + dx, y + dy);
			}
		}
		if (this.cursor) {
			this.cursor = {
				x: Math.max(0, Math.min(columns - 1, this.cursor.x + dx)),
				y: Math.max(0, Math.min(rows - 1, this.cursor.y + dy)),
			};
		}
		this.edited = undefined;
	}

	private syncPlayback() {
		window.clearInterval(this.timer);
		const { play = "Play", pause = "Pause" } = this.playButton.dataset;
		this.playButton.textContent = this.playing ? pause : play;
		if (!this.playing || !this.visible || document.hidden) return;
		this.timer = window.setInterval(() => {
			this.life.step();
			this.render();
		}, this.options.generationDelay);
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
		const x = event.clientX - bounds.left;
		const y = event.clientY - bounds.top;
		if (x < 0 || x >= bounds.width || y < 0 || y >= bounds.height) return;

		return {
			x: Math.floor(x / this.cellSize),
			y: Math.floor(y / this.cellSize),
		};
	}

	private bindEditing() {
		this.board.tabIndex = 0;
		this.board.addEventListener("pointermove", (event) => {
			const point = this.mouseCell(event);
			if (point?.x === this.hover?.x && point?.y === this.hover?.y) return;
			this.hover = point;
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
			this.cursor = {
				x: (this.seedOrigin?.x ?? 0) + Math.floor(this.pattern.width / 2),
				y: (this.seedOrigin?.y ?? 0) + Math.floor(this.pattern.height / 2),
			};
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
	}

	private reset() {
		window.clearTimeout(this.feedbackTimer);
		this.edited = undefined;
		this.seed();
		this.render();
	}

	private bindPlayback(resetButton: HTMLButtonElement) {
		const replay = resetButton.dataset.lifeReset === "replay";
		this.playButton.addEventListener("click", () => {
			this.playing = !this.playing;
			this.syncPlayback();
		});
		resetButton.addEventListener("click", () => {
			this.reset();
			if (replay) {
				this.playing = true;
				this.syncPlayback();
			}
		});
		this.reducedMotion.addEventListener("change", () => {
			if (this.reducedMotion.matches) {
				this.playing = false;
				if (replay) this.reset();
			}
			this.syncPlayback();
		});
		document.addEventListener("visibilitychange", () => this.syncPlayback());
		new ResizeObserver(() => this.resize()).observe(this.container);
		const threshold = this.options.visibilityThreshold;
		new IntersectionObserver(
			([entry]) => {
				this.visible =
					entry.isIntersecting && entry.intersectionRatio >= threshold;
				this.syncPlayback();
			},
			{ threshold },
		).observe(this.container);
	}
}
