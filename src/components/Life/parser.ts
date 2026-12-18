export type Pattern = {
	readonly width: number;
	readonly height: number;
	readonly liveCells: ReadonlyArray<readonly [x: number, y: number]>;
};

export class PatternParser {
	parse(text: string): Pattern {
		const liveCells: [number, number][] = [];
		let width = 0;
		let row = 0;
		let column = 0;

		for (let index = 0; index <= text.length; index++) {
			const character = text[index];
			if (character === "0" || character === "1") {
				if (character === "1") liveCells.push([column, row]);
				column++;
				continue;
			}

			if (character === "\r" && text[index + 1] === "\n") {
				index++;
			} else if (character !== "\n" && character !== undefined) {
				throw new SyntaxError(
					`Unexpected ${JSON.stringify(character)} at row ${row + 1}, column ${column + 1}`,
				);
			}

			if (character === undefined && column === 0 && row > 0) break;
			if (column === 0)
				throw new SyntaxError(`Empty row at row ${row + 1}, column 1`);

			if (row === 0) width = column;
			if (column !== width) {
				throw new SyntaxError(
					`Expected ${width} cells at row ${row + 1}, column ${Math.min(width, column) + 1}, found ${column}`,
				);
			}
			row++;
			column = 0;
		}

		return { width, height: row, liveCells };
	}
}
