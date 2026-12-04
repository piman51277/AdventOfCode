const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();
let sum = 0;
for (const line of input) {
  const chars = line.split("");
  let bestMod = chars.length;
  for (let mod = bestMod; mod > 0; mod--) {
    let isValid = true;
    //for the first go, just fill up the comparison buf
    let comparisonBuf = chars.slice(0, mod);
    for (let i = mod; i < chars.length; i++) {
      const target = comparisonBuf[i % mod];
      const current = chars[i];
      if (current == "?") {
        continue;
      } else if (target == "?") {
        comparisonBuf[i % mod] = current;
      } else if (target != current) {
        isValid = false;
        break;
      } else {
        continue;
      }
    }
    if (isValid) {
      bestMod = mod;
    }
  }
  sum += bestMod;
}
console.log(sum);
