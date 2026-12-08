const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const regex =
  /([A-Z]+) is ((at (\d+),(\d+))|(((\+|-)\d+),((\+|-)\d+) from ([A-Z]+))|(between ([A-Z]+) and ([A-Z]+)))/;

let positions = {};
let parsed = new Set();

let instructions = {};

for (const line of input) {
  const match = regex.exec(line);
  const key = match[1];
  instructions[key] = line;
}

function processLine(key) {
  const line = instructions[key];
  const match = regex.exec(line);
  if (parsed.has(key)) return null;

  if (match[3] != undefined) {
    //at ... ...
    positions[key] = [parseInt(match[4]), parseInt(match[5])];
    parsed.add(key);
  } else if (match[12] != undefined) {
    //between . .
    const refA = match[13];
    const refB = match[14];

    if (!parsed.has(refA)) {
      processLine(refA);
    }

    if (!parsed.has(refB)) {
      processLine(refB);
    }

    const posA = positions[refA];
    const posB = positions[refB];

    positions[key] = [(posA[0] + posB[0]) / 2, (posA[1] + posB[1]) / 2];
    parsed.add(key);
  } else if (match[6] != undefined) {
    const offX = parseInt(match[7]);
    const offY = parseInt(match[9]);
    const target = match[11];

    if (!parsed.has(target)) {
      processLine(target);
    }
    const posA = positions[target];

    positions[key] = [posA[0] + offX, posA[1] + offY];
    parsed.add(key);
  }
}

processLine("SHOVEL");

console.log(positions["SHOVEL"].join(","));
