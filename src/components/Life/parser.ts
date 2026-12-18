export type Pattern = {
	readonly width: number;
	readonly height: number;
	readonly liveCells: ReadonlyArray<readonly [x: number, y: number]>;
};

const zeroCode = "0".charCodeAt(0);

function isSpace(character: string | undefined) {
	return character === " " || character === "\t";
}

function isLineBreak(character: string | undefined) {
	return character === "\n" || character === "\r";
}

function isDigit(character: string) {
	return character >= "0" && character <= "9";
}

type Cursor = { text: string; index: number };

function skipSpaces(cursor: Cursor) {
	while (isSpace(cursor.text[cursor.index])) cursor.index++;
}

function skipLayout(cursor: Cursor, atLineStart = false) {
	const { text } = cursor;
	while (cursor.index < text.length) {
		skipSpaces(cursor);
		const next = text[cursor.index];
		if (isLineBreak(next)) {
			cursor.index++;
			atLineStart = true;
		} else if (atLineStart && next === "#") {
			while (cursor.index < text.length && !isLineBreak(text[cursor.index])) {
				cursor.index++;
			}
		} else {
			return;
		}
	}
}

function expectHeader(cursor: Cursor, token: string) {
	skipSpaces(cursor);
	const end = cursor.index + token.length;
	if (cursor.text.slice(cursor.index, end).toLowerCase() !== token) {
		throw new SyntaxError(`Expected "${token}" in the RLE header`);
	}
	cursor.index = end;
}

function readNumber(cursor: Cursor) {
	const { text } = cursor;
	let value = 0;
	while (cursor.index < text.length && isDigit(text[cursor.index])) {
		value = value * 10 + (text.charCodeAt(cursor.index) - zeroCode);
		cursor.index++;
	}
	if (!Number.isSafeInteger(value))
		throw new SyntaxError("RLE number is too large");
	return value;
}

function readHeader(cursor: Cursor) {
	const { text } = cursor;
	skipLayout(cursor, true);
	expectHeader(cursor, "x");
	expectHeader(cursor, "=");
	skipSpaces(cursor);
	const width = readNumber(cursor);
	expectHeader(cursor, ",");
	expectHeader(cursor, "y");
	expectHeader(cursor, "=");
	skipSpaces(cursor);
	const height = readNumber(cursor);
	if (width < 1 || height < 1) {
		throw new SyntaxError("RLE dimensions must be positive integers");
	}

	skipSpaces(cursor);
	if (text[cursor.index] === ",") {
		cursor.index++;
		expectHeader(cursor, "rule");
		expectHeader(cursor, "=");
		skipSpaces(cursor);
		const start = cursor.index;
		while (
			cursor.index < text.length &&
			!isSpace(text[cursor.index]) &&
			!isLineBreak(text[cursor.index])
		) {
			cursor.index++;
		}
		const rule = text.slice(start, cursor.index).toUpperCase();
		if (rule !== "B3/S23" && rule !== "23/3") {
			throw new SyntaxError(`Unsupported Life rule: ${rule}`);
		}
	}
	skipSpaces(cursor);
	if (cursor.index < text.length && !isLineBreak(text[cursor.index])) {
		throw new SyntaxError("Unexpected text in the RLE header");
	}
	return { width, height };
}

export function parseRle(text: string): Pattern {
	const cursor = { text, index: text.startsWith("\uFEFF") ? 1 : 0 };
	const { width, height } = readHeader(cursor);
	const liveCells: [number, number][] = [];
	let x = 0;
	let y = 0;

	while (cursor.index < text.length) {
		skipLayout(cursor);
		const next = text[cursor.index];
		if (next === undefined) break;
		if (next === "!") {
			cursor.index++;
			skipLayout(cursor);
			if (cursor.index < text.length) {
				throw new SyntaxError("Unexpected text after the RLE terminator");
			}
			break;
		}

		if (next === "0") {
			throw new SyntaxError("RLE counts must start with a nonzero digit");
		}
		const run = isDigit(next) ? readNumber(cursor) : 1;
		const token = text[cursor.index];
		cursor.index++;

		if (token === "$" && run <= height - y) {
			y += run;
			x = 0;
			continue;
		}
		if ((token !== "o" && token !== "b") || y >= height || run > width - x) {
			throw new SyntaxError(
				`Invalid RLE token or run at row ${y + 1}, column ${x + 1}`,
			);
		}

		const end = x + run;
		if (token === "o") {
			for (let column = x; column < end; column++) liveCells.push([column, y]);
		}
		x = end;
	}

	return { width, height, liveCells };
}
