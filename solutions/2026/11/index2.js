const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

//condense instructions
let instructions = [];
//{type, offset, condition}

for (const line of input) {
  const parts = line.split(" ");

  //has condition
  const hasCond = parts[5] == "if";

  let condition = parts.slice(6).join(" ");
  const thresh = parseInt(parts[8]);
  const condType = parts[7] == "<";

  //type of instruction
  const instrType = parts[3] == "-";
  // true if X - acc
  //false if acc + X
  let X = parseInt(instrType ? parts[2] : parts[4]);

  instructions.push({
    hasCond,
    X,
    instrType,
    condition,
    thresh,
    condType,
    line,
  });
}

//playback instruction backwards and BFS
instructions = instructions.reverse();

function key(a, b) {
  const low = Math.min(a, b);
  const high = Math.max(a, b);

  return `${low},${high}`;
}

function fromKey(key) {
  return key.split(",").map((k) => parseInt(k));
}

function condCheck(k, condition) {
  const acc = k;
  return eval(condition);
}

function aplX(k, X, instrType) {
  if (instrType) {
    return -1 * (k - X);
  } else {
    return k - X;
  }
}

function splitRange(lo, hi, thresh, condType) {
  //assume this is valid
  if (condType) {
    // <thresh
    return [
      [lo, Math.max(thresh - 1, lo)], //cond true
      [thresh, hi], //cond false
    ];
  } else {
    //>thresh
    return [
      [Math.min(thresh + 1, hi), hi], //cond true
      [lo, thresh], //cond false
    ];
  }
}

let states = new Set([`2026,2026`]);
for (const instruction of instructions) {
  const { hasCond, X, instrType, condition, thresh, condType, line } =
    instruction;
  let nextStates = new Set();

  for (const state of states) {
    const [sLow, sHigh] = fromKey(state);

    //if non-conditional just do it
    if (!hasCond) {
      nextStates.add(key(aplX(sLow, X, instrType), aplX(sHigh, X, instrType)));
    } else {
      //try applying it
      const aX = aplX(sLow, X, instrType);
      const aY = aplX(sHigh, X, instrType);

      const aLow = Math.min(aX, aY);
      const aHigh = Math.max(aX, aY);

      //if the threshold is outside of the range, operate on the entire range
      if (!(aLow <= thresh && thresh <= aHigh)) {
        //if the entire range passes, add
        if (condCheck(aLow, condition) && condCheck(aHigh, condition)) {
          nextStates.add(key(aLow, aHigh));
        }
      } else {
        //split the range
        const [okRange, other] = splitRange(aLow, aHigh, thresh, condType);
        nextStates.add(key(...okRange));
      }

      //if unmodified fails,add

      if (!(sLow <= thresh && thresh <= sHigh)) {
        //if the entire range doesn't pas, add
        if (!condCheck(sLow, condition) && !condCheck(sHigh, condition)) {
          nextStates.add(key(sLow, sHigh));
        }
      } else {
        //split
        const [okRange, other] = splitRange(sLow, sHigh, thresh, condType);
        nextStates.add(key(...other));
      }
    }
  }

  //merge overlapping ranges
  nextStates = [...nextStates]
    .map((k) => fromKey(k))
    .sort((a, b) => a[0] - b[0]);

  let merged = [];
  for (const [lo, hi] of nextStates) {
    const last = merged[merged.length - 1];
    if (last && lo <= last[1] + 1) {
      last[1] = Math.max(last[1], hi);
    } else {
      merged.push([lo, hi]);
    }
  }
  merged = merged.map((k) => key(...k));

  states = new Set(merged);
}

let count = 0;
for (const state of states) {
  const [lo, hi] = fromKey(state);
  count += hi - lo + 1;
}

console.log(count);
