const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const ops = [
  (str) => {
    return (str += "5");
  }, // 5
  (str) => {
    if (str.length === 0) return str;
    return parseInt(str) * 7 + "";
  }, // *7
  (str) => {
    if (str.length === 0) return str;
    return parseInt(str) * 6 + "";
  }, // *6
  (str) => {
    if (str.length === 0) return str;
    return str.replace(/1/g, "9");
  }, //1->9
  (str) => {
    if (str.length === 0) return str;
    return parseInt(str).toString(8);
  }, // oct
  (str) => {
    if (str.length === 0) return str;
    return str.slice(0, -1);
  }, //bksp
  (str) => {
    return (str += "9");
  }, // 9
  (str) => {
    if (str.length === 0) return str;
    return Math.floor(parseInt(str) / 2) + "";
  }, // /2
  (str) => {
    if (str.length === 0) return "8";
    return str.replace(/0/g, "8");
  }, //0->8
];

let reached = new Set();

let queue = [""];
reached.add("");

while (queue.length > 0) {
  const entry = queue.pop();
  const addArr = [];

  for (const op of ops) {
    let next = op(entry);
    if (next != "") {
      next = parseInt(next) + "";
    }

    if (next.length <= 4 && !reached.has(next)) {
      addArr.push(next);
      reached.add(next);
    }
  }
  queue = queue.concat(...addArr);
}

let reachedArray = Array.from(reached).map((k) => parseInt(k));
reachedArray = reachedArray.sort((a, b) => a - b);

let sum = 0;
for (const str of reachedArray) {
  if (str == "" || isNaN(str)) continue;
  sum += parseInt(str);
}

console.log(sum);
