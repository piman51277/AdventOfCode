const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const regex =
  /([A-Z]+) is ((at (\d+),(\d+))|(((\+|-)\d+),((\+|-)\d+) from ([A-Z]+))|(between ([A-Z]+) and ([A-Z]+)))/;

let instructions = {};

for (const line of input) {
  const match = regex.exec(line);
  const key = match[1];
  instructions[key] = line;
}

const equations = [];

function processLine(line) {
  const match = regex.exec(line);
  const key = match[1];

  if (match[3] != undefined) {
    //at ... ...
    equations.push(`${key}_x = ${parseInt(match[4])}`);
    equations.push(`${key}_y = ${parseInt(match[5])}`);
  } else if (match[12] != undefined) {
    //between . .
    const refA = match[13];
    const refB = match[14];

    equations.push(`${key}_x = 0.5*${refA}_x + 0.5*${refB}_x`);
    equations.push(`${key}_y = 0.5*${refA}_y + 0.5*${refB}_y`);
  } else if (match[6] != undefined) {
    const offX = parseInt(match[7]);
    const offY = parseInt(match[9]);
    const target = match[11];

    equations.push(`${key}_x = ${target}_x + ${offX}`);
    equations.push(`${key}_y = ${target}_y + ${offY}`);
  }
}

for (const line of input) {
  try {
    processLine(line);
  } catch (e) {
    //silent fail
  }
}

fs.writeFileSync("equations.txt", equations.join("\n"));
