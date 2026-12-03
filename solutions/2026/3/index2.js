const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").trim().split("\n");
const grid = input.map((line) => line.split("").map((char) => char == "#"));
const height = grid.length;
const width = grid[0].length;

let found = new Map();
for (let x = 0; x < width; x++) {
  for (let y = 0; y < height; y++) {
    if (!grid[y][x]) continue;

    const maxWidth = width - x;
    const maxHeight = height - y;

    //offset from top to lop right
    for (let xOffset = 0; xOffset < maxWidth; xOffset++) {
      for (let yOffset = 0; yOffset < maxHeight; yOffset++) {
        if (xOffset === 0 && yOffset === 0) continue;

        const corners = [
          [x, y],
          [x + xOffset, y + yOffset],
          [x + xOffset - yOffset, y + yOffset + xOffset],
          [x - yOffset, y + xOffset],
        ];

        let isSquare = true;
        for (const [cx, cy] of corners) {
          if (
            cx < 0 ||
            cx >= width ||
            cy < 0 ||
            cy >= height ||
            !grid[cy][cx]
          ) {
            isSquare = false;
            break;
          }
        }

        if (isSquare) {
          const points = corners.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
          const key = `${points.map(([cx, cy]) => `${cx},${cy}`).join(" ; ")}`;

          if (!found.has(key)) {
            found.set(key, true);
          }
        }
      }
    }
  }
}

console.log(found.size);
