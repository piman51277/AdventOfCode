const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const frequencyMap = new Map();

for (let line of input) {
  line = line.trim();
  if (frequencyMap.has(line)) {
    frequencyMap.set(line, frequencyMap.get(line) + 1);
  } else {
    frequencyMap.set(line, 1);
  }
}

const sorted = Array.from(frequencyMap.entries()).sort((a, b) => a[1] - b[1]);

const t0 = parseInt(sorted[0][0]);
const t1 = parseInt(sorted[1][0]);
const t2 = parseInt(sorted[2][0]);

console.log(t0 * t1 * t2);
