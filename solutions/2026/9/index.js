const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").trim().split("\n");
const rawGrid = input.map((line) => line.split(""));
const height = rawGrid.length;
const width = rawGrid[0].length;

//Utilities

//char map
const charMapOriginal = {
  "": "#",
  dl: "7",
  dr: "F",
  du: "|",
  lr: "-",
  lu: "J",
  ru: "L",
  x: ".",
};
const charMapFancy = {
  "": "█",
  dl: "╗",
  dr: "╔",
  du: "║",
  lr: "═",
  lu: "╝",
  ru: "╚",
  x: "•",
};
const charMap = charMapOriginal;

//parse cells to subset of "lrudx"
//for Left Right Up Down Xunknown

const allDirSet = new Set(["l", "r", "u", "d"]);

const grid = [];
for (let y = 0; y < height; y++) {
  const row = [];
  for (let x = 0; x < width; x++) {
    const char = rawGrid[y][x];

    if (char == ".") {
      row.push(new Set(["x"]));
    } else if (char == "|") {
      row.push(new Set(["u", "d"]));
    } else if (char == "-") {
      row.push(new Set(["l", "r"]));
    } else if (char == "F") {
      row.push(new Set(["d", "r"]));
    } else if (char == "7") {
      row.push(new Set(["d", "l"]));
    } else if (char == "L") {
      row.push(new Set(["u", "r"]));
    } else if (char == "J") {
      row.push(new Set(["u", "l"]));
    } else {
      row.push(new Set());
    }
  }
  grid.push(row);
}

function printGrid() {
  console.log();

  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) {
      const elem = grid[y][x];
      const key = [...elem].sort().join("");
      row += charMap[key];
    }
    console.log(row);
  }
}

while (true) {
  let updated = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!grid[y][x].has("x")) continue;

      let hasUp = y > 0 && grid[y - 1][x].has("d");
      let hasDown = y < height - 1 && grid[y + 1][x].has("u");
      let hasLeft = x > 0 && grid[y][x - 1].has("r");
      let hasRight = x < width - 1 && grid[y][x + 1].has("l");

      const connectSet = new Set();
      if (hasUp) connectSet.add("u");
      if (hasDown) connectSet.add("d");
      if (hasLeft) connectSet.add("l");
      if (hasRight) connectSet.add("r");

      //if there's exactly 2, resolve immediatley
      if (connectSet.size == 2) {
        grid[y][x] = connectSet;
        updated = true;
        continue;
      }

      let openUp =
        y > 0 && (grid[y - 1][x].has("d") || grid[y - 1][x].has("x"));
      let openDown =
        y < height - 1 && (grid[y + 1][x].has("u") || grid[y + 1][x].has("x"));
      let openLeft =
        x > 0 && (grid[y][x - 1].has("r") || grid[y][x - 1].has("x"));
      let openRight =
        x < width - 1 && (grid[y][x + 1].has("l") || grid[y][x + 1].has("x"));

      const blockSet = new Set();
      if (!openUp) blockSet.add("u");
      if (!openDown) blockSet.add("d");
      if (!openLeft) blockSet.add("l");
      if (!openRight) blockSet.add("r");

      const possSet = allDirSet.difference(blockSet);

      //if there's exactly 2, resolve immediatley
      if (possSet.size == 2) {
        grid[y][x] = possSet;
        updated = true;
        continue;
      }
    }
  }

  if (!updated) break;
}

console.log("final:");
printGrid();

let baseTimeTable = {
  du: 2,
  lr: 3,
  dr: 5,
  dl: 7,
  ru: 11,
  lu: 13,
  "": 0,
};

let score = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (grid[y][x].has("x")) continue;
    const base = baseTimeTable[[...grid[y][x]].sort().join("")];
    score += (y + 1000 * x + 1) * base;
  }
}
console.log(score);
