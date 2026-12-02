const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const program = input[0];

const charFreq = new Map();

for (let i = 0; i < program.length; i++) {
  const char = program[i];

  if (charFreq.has(char)) {
    charFreq.set(char, charFreq.get(char) + 1);
  } else {
    charFreq.set(char, 1);
  }
}

let sum = 0;
for ([key, value] of charFreq.entries()) {
  sum += value * 6;
}

console.log(sum - 5);

//roygbvroygbvroygbvroygbvroygbvroygbv
//                   ^