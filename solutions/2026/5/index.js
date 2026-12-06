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

//get all possible sequencues of 3 ops
let sequences = [];
for (let i = 0; i < ops.length; i++) {
  for (let j = 0; j < ops.length; j++) {
    for (let k = 0; k < ops.length; k++) {
      sequences.push([i, j, k]);
    }
  }
}

for (const seq of sequences) {
  const start = "";
  const start1 = ops[seq[0]](start);
  const start2 = ops[seq[1]](start1);
  let start3 = ops[seq[2]](start2);

  if (start3 == "") start3 = "0";
  reached.add(start3);
}

let reachedArray = Array.from(reached).map((k) => parseInt(k));
reachedArray = reachedArray.sort((a, b) => b - a);

console.log(reachedArray);

let sum = 0;
for (const str of reachedArray) {
  sum += parseInt(str);
  console.log(str);
}

console.log(sum);
