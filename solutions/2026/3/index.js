const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").trim().split("\n");
const grid = input.map((line) => line.split("").map((char) => char == "#"));
const height = grid.length;
const width = grid[0].length;

let count = 0;
for (let x = 0; x < width; x++) {
  for (let y = 0; y < height; y++) {
    //assume this is the top left corner
    if (!grid[y][x]) continue;

    const maxWidth = width - x;
    const maxHeight = height - y;
    const maxDim = Math.min(maxWidth, maxHeight);
    for (let size = 2; size <= maxDim; size++) {
      let isSquare = true;

      const corners = [
        [x, y],
        [x + size - 1, y],
        [x, y + size - 1],
        [x + size - 1, y + size - 1],
      ];

      for (const [cx, cy] of corners) {
        if (!grid[cy][cx]) {
          isSquare = false;
          break;
        }
      }

      if (isSquare) {
        count++;
      }
    }
  }
}

console.log(count);
