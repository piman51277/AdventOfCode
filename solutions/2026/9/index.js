const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").trim().split("\n");
const grid = input.map((line) => line.split(""));
const height = grid.length;
const width = grid[0].length;

function getNeighborsLocation(x, y) {
  var neighbors = [
    //orth
    x > 0 ? [x - 1, y] : null,
    x < grid[0].length - 1 ? [x + 1, y] : null,
    y > 0 ? [x, y - 1] : null,
    y < grid.length - 1 ? [x, y + 1] : null,
  ];
  return neighbors.filter((k) => k !== null);
}
while (true) {
  let updated = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] != ".") continue;

      let hasUp =
        y > 0 &&
        (grid[y - 1][x] == "F" ||
          grid[y - 1][x] == "7" ||
          grid[y - 1][x] == "|");
      let hasDown =
        y < height - 1 &&
        (grid[y + 1][x] == "L" ||
          grid[y + 1][x] == "J" ||
          grid[y + 1][x] == "|");
      let hasLeft =
        x > 0 &&
        (grid[y][x - 1] == "F" ||
          grid[y][x - 1] == "L" ||
          grid[y][x - 1] == "-");
      let hasRight =
        x < width - 1 &&
        (grid[y][x + 1] == "7" ||
          grid[y][x + 1] == "J" ||
          grid[y][x + 1] == "-");

      let connectCount = 0;
      if (hasUp) connectCount++;
      if (hasDown) connectCount++;
      if (hasLeft) connectCount++;
      if (hasRight) connectCount++;

      //we can't properly handle cases with more than 2 connections
      if (connectCount > 2) continue;

      if (hasUp && hasDown) {
        grid[y][x] = "|";
        updated = true;
      } else if (hasRight && hasLeft) {
        grid[y][x] = "-";
        updated = true;
      } else if (hasUp && hasRight) {
        grid[y][x] = "L";
        updated = true;
      } else if (hasUp && hasLeft) {
        grid[y][x] = "J";
        updated = true;
      } else if (hasDown && hasRight) {
        grid[y][x] = "F";
        updated = true;
      } else if (hasDown && hasLeft) {
        grid[y][x] = "7";
        updated = true;
      }

      //handle blockages
      let isBlockedUp =
        y == 0 ||
        grid[y - 1][x] == "#" ||
        grid[y - 1][x] == "L" ||
        grid[y - 1][x] == "J" ||
        grid[y - 1][x] == "-";
      let isBlockedDown =
        y == height - 1 ||
        grid[y + 1][x] == "#" ||
        grid[y + 1][x] == "F" ||
        grid[y + 1][x] == "7" ||
        grid[y + 1][x] == "-";
      let isBlockedLeft =
        x == 0 ||
        grid[y][x - 1] == "#" ||
        grid[y][x - 1] == "7" ||
        grid[y][x - 1] == "J" ||
        grid[y][x - 1] == "|";
      let isBlockedRight =
        x == width - 1 ||
        grid[y][x + 1] == "#" ||
        grid[y][x + 1] == "F" ||
        grid[y][x + 1] == "L" ||
        grid[y][x + 1] == "|";

      let blockCount = 0;
      if (isBlockedUp) blockCount++;
      if (isBlockedDown) blockCount++;
      if (isBlockedLeft) blockCount++;
      if (isBlockedRight) blockCount++;

      //if more than 2 are blocked we can't handle
      if (blockCount > 2) continue;

      if (isBlockedUp && isBlockedDown) {
        grid[y][x] = "-";
        updated = true;
      } else if (isBlockedRight && isBlockedLeft) {
        grid[y][x] = "|";
        updated = true;
      } else if (isBlockedUp && isBlockedRight) {
        grid[y][x] = "7";
        updated = true;
      } else if (isBlockedUp && isBlockedLeft) {
        grid[y][x] = "F";
        updated = true;
      } else if (isBlockedDown && isBlockedRight) {
        grid[y][x] = "J";
        updated = true;
      } else if (isBlockedDown && isBlockedLeft) {
        grid[y][x] = "L";
        updated = true;
      }
    }
  }

  if (!updated) break;
}

let baseTimeTable = {
  "|": 2,
  "-": 3,
  F: 5,
  7: 7,
  L: 11,
  J: 13,
  "#": 0,
};

let score = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (grid[y][x] == ".") continue;
    const base = baseTimeTable[grid[y][x]];

    score += (y + 1000 * x + 1) * base;
  }
}
console.log(score);
