const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n\n");

class MinHeap {
  constructor() {
    this.a = [];
  }
  get size() {
    return this.a.length;
  }
  push(item) {
    const a = this.a;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        let l = 2 * i + 1,
          r = l + 1,
          m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
}

const moveToOffset = {
  U: [0, -1],
  D: [0, 1],
  L: [-1, 0],
  R: [1, 0],
};
const moves = "UDLR".split("");

let prod = 1;

for (const testCase of input) {
  const lines = testCase.trim().split("\n");
  const grid = lines.map((line) => line.split(""));
  const height = grid.length;
  const width = grid[0].length;

  const starts = [];
  const ends = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] == "@") {
        starts.push([x, y]);
        grid[y][x] = ".";
      }
      if (grid[y][x] == "S") {
        ends.push([x, y]);
      }
    }
  }

  const key = ([x, y]) => y * width + x;

  function isWall(x, y) {
    return y < 0 || y >= height || x < 0 || x >= width || grid[y][x] == "#";
  }

  function tickPositions(positions, move) {
    const [dX, dY] = moveToOffset[move];
    const output = [];
    for (const [x, y] of positions) {
      const propX = x + dX;
      const propY = y + dY;
      output.push(isWall(propX, propY) ? [x, y] : [propX, propY]);
    }
    return output;
  }

  const distTo = Array.from({ length: height }, () =>
    Array(width).fill(Infinity),
  );
  const q = [];
  for (const [ex, ey] of ends) {
    distTo[ey][ex] = 0;
    q.push([ex, ey]);
  }
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    for (const [dx, dy] of Object.values(moveToOffset)) {
      const nx = x + dx,
        ny = y + dy;
      if (isWall(nx, ny) || distTo[ny][nx] !== Infinity) continue;
      distTo[ny][nx] = distTo[y][x] + 1;
      q.push([nx, ny]);
    }
  }

  function heuristic(positions) {
    let max = 0;
    for (const [x, y] of positions) max = Math.max(max, distTo[y][x]);
    return max;
  }

  function allDone(positions) {
    const occupied = new Set(positions.map(key));
    return ends.every((e) => occupied.has(key(e)));
  }

  function hashPos(positions) {
    return positions.map(key).join(",");
  }

  let finalLen = -1;

  if (heuristic(starts) !== Infinity) {
    const bestG = new Map([[hashPos(starts), 0]]);
    const heap = new MinHeap();
    heap.push([heuristic(starts), 0, starts]); // [f, g, positions]

    while (heap.size > 0) {
      const [, g, position] = heap.pop();
      const hash = hashPos(position);

      if (g > bestG.get(hash)) continue; // stale entry

      if (allDone(position)) {
        finalLen = g;
        break;
      }

      for (const move of moves) {
        const newPosition = tickPositions(position, move);

        const h = heuristic(newPosition);
        if (h === Infinity) continue;

        const newHash = hashPos(newPosition);
        const ng = g + 1;
        const old = bestG.get(newHash);

        if (old === undefined || ng < old) {
          bestG.set(newHash, ng);
          heap.push([ng + h, ng, newPosition]);
        }
      }
    }
  }

  prod *= finalLen;
}
console.log(prod);
