import { Life } from "./life";
import type { Pattern } from "./parser";

const maxCellSize = 16;
const gridPadding = 10;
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
	private seedOrigin: Cell | undefined;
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
		this.life = new Life(
			pattern.width + gridPadding,
			pattern.height + gridPadding,
		);
		this.line = palette.getPropertyValue("--color-life-grid");
		this.ink = palette.getPropertyValue("--color-life-ink");
		this.cellColor = palette.getPropertyValue("--color-life-cell");
	}

	private seed() {
		this.life.clear();
		if (!this.seedOrigin) return;
		for (const [x, y] of this.pattern.liveCells) {
			this.life.add(x + this.seedOrigin.x, y + this.seedOrigin.y);
		}
	}

	private render() {
		const { cellSize } = this;
		const width = this.life.width * cellSize;
		const height = this.life.height * cellSize;
		this.ctx.clearRect(0, 0, this.board.clientWidth, this.board.clientHeight);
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

		const inset = Math.min(1.5, cellSize * 0.15);
		const fillSize = cellSize - inset * 2;
		this.ctx.fillStyle = this.cellColor;
		for (let y = 0; y < this.life.height; y++) {
			for (let x = 0; x < this.life.width; x++) {
				if (this.life.alive(x, y))
					this.ctx.fillRect(
						x * cellSize + inset,
						y * cellSize + inset,
						fillSize,
						fillSize,
					);
			}
		}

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
		const width = this.board.clientWidth;
		const height = this.board.clientHeight;
		if (!width || !height) return;
		const left = this.desktop.matches ? width * 0.5 : 0;
		const top = this.desktop.matches ? 0 : height * 0.62;
		const availableWidth = width - left;
		const availableHeight = height - top;
		const minColumns = this.pattern.width + gridPadding;
		const minRows = this.pattern.height + gridPadding;
		this.cellSize = Math.min(
			maxCellSize,
			availableWidth / minColumns,
			availableHeight / minRows,
		);

		const columns = Math.max(minColumns, Math.ceil(width / this.cellSize));
		const rows = Math.max(minRows, Math.ceil(height / this.cellSize));
		const inset = gridPadding / 2;
		const origin = {
			x: Math.max(
				inset,
				Math.min(
					columns - this.pattern.width - inset,
					Math.round(
						(left + availableWidth / 2) / this.cellSize -
							this.pattern.width / 2,
					),
				),
			),
			y: Math.max(
				inset,
				Math.min(
					rows - this.pattern.height - inset,
					Math.round(
						(top + availableHeight / 2) / this.cellSize -
							this.pattern.height / 2,
					),
				),
			),
		};
		this.resizeLife(columns, rows, origin);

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
		this.hover = this.pointerStart = undefined;
		this.board.style.cursor = "";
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
