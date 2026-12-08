const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const seed = input[0].split(" ")[1];
const passStart = parseInt(input[1].split(" ")[2]);
const passLen = parseInt(input[2].split(" ")[2]);

let working = seed;

for (let i = 0; i < 100; i++) {
  let next = working;

  let startIdx = i;
  let count = i;
  for (let j = startIdx + count; j >= startIdx; j--) {
    next += working[j];
  }

  working = next;

  if (working.length > passStart + passLen) {
    console.log(working.slice(passStart - 1, passLen + passStart - 1));
    break;
  }
}
