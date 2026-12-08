const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const seed = input[0].split(" ")[1];
const passStart = parseInt(input[1].split(" ")[2]) - 1 + 100000000000000;
const passLen = parseInt(input[2].split(" ")[2]);

//nth triangle number, 0 index
let cache = [];
function T(n) {
  if (n <= 0) {
    cache[n] == 1;
    return 1;
  }
  if (cache[n] != undefined) return cache[n];

  const value = ((n + 1) * (n + 2)) / 2;
  cache[n] = value;
  return value;
}
//figure out which step generated this
function getChar(index) {
  const base = seed.length;
  if (index < base) {
    return seed[index];
  }
  //get the step this was generated in
  let step = 0;
  let size = base + T(0);
  while (size <= index) {
    step++;
    size = T(step) + base;
  }
  //the kth char of the nth step is at T(n) + base + k
  //and is from n + (n-k)
  const k = index - T(step - 1) - base;
  const prev = step + (step - k);
  return getChar(prev);
}
let string = "";
for (let i = 0; i < passLen; i++) {
  const value = getChar(passStart + i);
  string += value;
}
console.log(string);
