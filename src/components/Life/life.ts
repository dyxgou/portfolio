import Grid from "./grid";

export class Life {
  private current: Grid;
  private next: Grid;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.current = new Grid(width, height, 0);
    this.next = new Grid(width, height, 0);
  }

  alive(x: number, y: number) {
    return this.current.getValue(this.current.getIndex(x, y));
  }

  add(x: number, y: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.current.setAlive(this.current.getIndex(x, y));
    }
  }

  toggle(x: number, y: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.current.toggle(this.current.getIndex(x, y));
    }
  }

  clear() {
    this.current.clear();
  }

  step() {
    this.next.clear();
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        let neighbors = 0;
        for (
          let ny = Math.max(0, y - 1);
          ny <= Math.min(y + 1, this.height - 1);
          ny++
        ) {
          for (
            let nx = Math.max(0, x - 1);
            nx <= Math.min(x + 1, this.width - 1);
            nx++
          ) {
            if ((nx !== x || ny !== y) && this.alive(nx, ny)) neighbors++;
          }
        }

        if (neighbors === 3 || (neighbors === 2 && this.alive(x, y))) {
          this.next.setAlive(this.next.getIndex(x, y));
        }
      }
    }
    [this.current, this.next] = [this.next, this.current];
  }
}
