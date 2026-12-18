const BIT_LENGHT_32 = 32;

class Grid {
	#cells: Uint32Array;
	#rows: number;
	#cols: number;
	minCells: number;

	constructor(rows: number, cols: number, minCells: number) {
		this.#rows = rows;
		this.#cols = cols;
		this.minCells = minCells;
		const lenght = Math.ceil((this.#rows * this.#cols) / BIT_LENGHT_32);

		this.#cells = new Uint32Array(lenght).fill(0);
	}

	getIndex(x: number, y: number) {
		return y * this.#rows + x;
	}

	getValue(index: number): boolean {
		const idx = Math.floor(index / BIT_LENGHT_32);
		const pos = index - BIT_LENGHT_32 * idx;

		const value = this.#cells[idx];
		const curVal = (value >> pos) & 1;
		return curVal === 1;
	}

	setAlive(index: number) {
		this.#cells[index >>> 5] |= 1 << (index & 31);
	}

	clear() {
		this.#cells.fill(0);
	}

	toggle(index: number) {
		this.#cells[index >>> 5] ^= 1 << (index & 31);
	}

	#getRandomNumber(): number {
		return Math.floor(Math.random() * this.#rows);
	}

	#isActiveCell(): boolean {
		const random = this.#getRandomNumber();

		return random <= this.minCells;
	}

	generateInitialState() {
		for (let y = 0; y < this.#cols; y++) {
			for (let x = 0; x < this.#rows; x++) {
				if (this.#isActiveCell()) {
					this.toggle(this.getIndex(x, y));
				}
			}
		}
	}
}

export default Grid;
