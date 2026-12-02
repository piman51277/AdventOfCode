const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const program = input[0];

// mod 6
const mapping = "roygbv";

let currentIdx = 0;
let distance = 0;
for (let i = 0; i < program.length; i++) {
  const command = program[i];

  const commandValue = mapping.indexOf(command);
  if (commandValue > currentIdx) {
    distance += commandValue - currentIdx;
    console.log(commandValue - currentIdx);
  } else {
    distance += 6 - currentIdx + commandValue;
    console.log(6 - currentIdx + commandValue);
  }

  currentIdx = commandValue;
}
console.log(distance);
