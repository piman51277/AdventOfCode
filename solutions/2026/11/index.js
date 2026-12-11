const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

let acc = 2026;

for (const line of input) {
  const parts = line.split(" ");

  //has condition
  const hasCond = parts[5] == "if";

  let condition = parts.slice(6);
  const isCondTrue = hasCond && eval(condition.join(" "));

  //type of instruction
  const instrType = parts[3] == "-";
  // true if X - acc
  //false if acc + X
  const X = parseInt(instrType ? parts[2] : parts[4]);

  if (hasCond) {
    if (isCondTrue) {
      if (instrType) {
        acc = X - acc;
      } else {
        acc = X + acc;
      }
    }
  } else {
    if (instrType) {
      acc = X - acc;
    } else {
      acc = X + acc;
    }
  }
}
console.log(acc);
