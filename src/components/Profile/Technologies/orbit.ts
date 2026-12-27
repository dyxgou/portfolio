const DRAG_THRESHOLD_PX = 5;
const DEGREES_PER_PIXEL = 0.3;

function element(root: HTMLElement, selector: string) {
	const child = root.querySelector<HTMLElement>(selector);
	if (!child) throw new Error(`Missing stack element: ${selector}`);
	return child;
}

export class Orbit {
	private readonly root: HTMLElement;
	private readonly track: HTMLElement;
	private readonly buttons: HTMLButtonElement[];
	private readonly details: HTMLElement[];
	private readonly playback: HTMLElement;
	private selected = 0;
	private offset = 0;
	private direction = 1;

	constructor(root: HTMLElement) {
		this.root = root;
		this.track = element(root, "[data-track]");
		this.playback = element(root, "[data-playback]");
		this.buttons = Array.from(this.track.querySelectorAll("button"));
		this.details = Array.from(
			root.querySelectorAll<HTMLElement>("[data-details]"),
		);

		if (
			!CSS.supports("width: calc(1px * cos(0deg))") ||
			!("registerProperty" in CSS)
		) {
			return;
		}

		this.buttons.forEach((button, index) => {
			this.bindButton(button, index);
		});
		this.bindControls();
	}

	private bindButton(button: HTMLButtonElement, index: number) {
		button.addEventListener("pointerenter", (event) => {
			if (event.pointerType === "mouse" && !event.buttons) this.select(index);
		});
		button.addEventListener("focus", () => {
			if (button.matches(":focus-visible")) this.select(index);
		});
		button.addEventListener("click", () => {
			this.select(index);
			this.setPaused(true);
		});
		button.addEventListener("keydown", (event) => {
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
			event.preventDefault();
			this.step(event.key === "ArrowLeft" ? -1 : 1, index);
			this.buttons[this.selected].focus({ preventScroll: true });
		});
	}

	private bindControls() {
		const { root, track } = this;

		this.playback.addEventListener("click", () => {
			this.setPaused(!root.hasAttribute("data-paused"));
		});

		element(root, "[data-previous]").addEventListener("click", () =>
			this.step(-1),
		);

		element(root, "[data-next]").addEventListener("click", () => this.step(1));
		track.addEventListener("pointerdown", (event) => this.startDrag(event));

		new IntersectionObserver(([entry]) => {
			root.toggleAttribute("data-visible", entry.isIntersecting);
		}).observe(track);
	}

	private select(index: number) {
		if (this.selected === index) return;

		this.buttons[this.selected].ariaPressed = "false";
		this.details[this.selected].ariaHidden = "true";
		this.selected = index;
		this.buttons[index].ariaPressed = "true";
		this.details[index].ariaHidden = "false";
	}

	private step(delta: number, from = this.selected) {
		const count = this.buttons.length;

		this.setPaused(true);
		this.track.classList.add("animate-orbit-step");
		this.setOffset(this.offset - (delta * 360) / count);
		this.select((from + delta + count) % count);
	}

	private setPaused(paused: boolean) {
		this.root.toggleAttribute("data-paused", paused);
		const { play, pause } = this.playback.dataset;
		this.playback.ariaLabel = (paused ? play : pause) ?? null;
	}

	private setOffset(angle: number) {
		// Keep angles continuous so crossing 360° still moves just one position.
		this.offset = angle;
		this.track.style.setProperty("--stack-offset", `${angle}deg`);
	}

	private startDrag(event: PointerEvent) {
		const { track, root } = this;
		if (!event.isPrimary || event.button !== 0) return;

		const { clientX, clientY, pointerId } = event;
		const bounds = track.getBoundingClientRect();
		// The front and back of the ring travel in opposite directions.
		const side = clientY < bounds.top + bounds.height / 2 ? 1 : -1;
		let origin = this.offset;
		const gesture = new AbortController();
		const options = { signal: gesture.signal };
		let dragging = false;
		let direction = this.direction;

		const finish = () => {
			gesture.abort();
			root.removeAttribute("data-dragging");
		};

		// Capture only after horizontal intent, so a tap still activates the icon.
		window.addEventListener(
			"pointermove",
			(move) => {
				if (move.pointerId !== pointerId) return;
				const dx = move.clientX - clientX;
				if (!dragging) {
					if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
					// Catch an unfinished step at its current angle.
					origin = Number.parseFloat(
						getComputedStyle(track).getPropertyValue("--stack-offset"),
					);
					track.classList.remove("animate-orbit-step");
					dragging = true;
					track.setPointerCapture(pointerId);
					root.toggleAttribute("data-dragging", true);
				}
				if (dx) direction = side * Math.sign(dx);
				this.setOffset(origin + side * dx * DEGREES_PER_PIXEL);
			},
			options,
		);

		window.addEventListener(
			"pointerup",
			(up) => {
				if (up.pointerId !== pointerId) return;
				if (dragging) this.setDirection(direction);
				finish();
			},
			options,
		);
		window.addEventListener(
			"pointercancel",
			(cancel) => {
				if (cancel.pointerId === pointerId) finish();
			},
			options,
		);
		window.addEventListener("blur", finish, options);
	}

	private setDirection(direction: number) {
		if (direction === this.direction) return;
		// Compensate for the sign change so the ring never jumps on release.
		const phase = getComputedStyle(this.track).getPropertyValue(
			"--stack-phase",
		);
		this.setOffset(this.offset + 2 * this.direction * Number.parseFloat(phase));
		this.direction = direction;
		this.track.style.setProperty("--direction", String(direction));
	}
}
