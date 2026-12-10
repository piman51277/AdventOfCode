const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n\n");

let prod = 1;

for (const testCase of input) {
  const lines = testCase.trim().split("\n");
  const grid = lines.map((line) => line.split(""));
  const height = grid.length;
  const width = grid[0].length;

  function key(y, x) {
    return y * width + x;
  }

  let starts = [];
  let ends = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] == "@") {
        starts.push([y, x]);
        grid[y][x] = ".";
      }
      if (grid[y][x] == "S") {
        ends.push([y, x]);
      }
    }
  }

  let stepSum = 0;

  for (const start of starts) {
    let seen = new Set();

    let finalDist = -1;
    const [y, x] = start;

    let queue = [[x, y, 0]];
    while (queue.length > 0) {
      const [x, y, dist] = queue.shift();

      if (seen.has(key(y, x))) continue;
      seen.add(key(y, x));

      const neighbors = [
        x > 0 ? [x - 1, y] : null,
        x < grid[0].length - 1 ? [x + 1, y] : null,
        y > 0 ? [x, y - 1] : null,
        y < grid.length - 1 ? [x, y + 1] : null,
      ].filter((k) => k !== null);

      for (const neighbor of neighbors) {
        const [nX, nY] = neighbor;
        if (grid[nY][nX] == ".") {
          queue.push([nX, nY, dist + 1]);
        } else if (grid[nY][nX] == "S") {
          finalDist = dist + 1;
          break;
        }
      }
      if (finalDist != -1) {
        break;
      }
    }

    stepSum += finalDist;
  }
  prod *= stepSum;
}
console.log(prod);
