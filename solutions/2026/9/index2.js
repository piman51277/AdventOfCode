const fs = require("fs");
const input = fs.readFileSync("input-edit.txt", "utf8").trim().split("\n");
const rawGrid = input.map((line) => line.split(""));
const height = rawGrid.length;
const width = rawGrid[0].length;

// copy input.txt to input-edit.txt
// and constantly go back and forth making small hand edits.

//Utilities

class UnionFind {
  constructor(size) {
    this.parent = Array.from({ length: size }, (_, i) => i);
    this.rank = Array(size).fill(0);
  }

  find(u) {
    if (this.parent[u] !== u) {
      this.parent[u] = this.find(this.parent[u]);
    }
    return this.parent[u];
  }

  union(u, v) {
    const rootU = this.find(u);
    const rootV = this.find(v);

    if (rootU !== rootV) {
      if (this.rank[rootU] > this.rank[rootV]) {
        this.parent[rootV] = rootU;
      } else if (this.rank[rootU] < this.rank[rootV]) {
        this.parent[rootU] = rootV;
      } else {
        this.parent[rootV] = rootU;
        this.rank[rootU]++;
      }
    }
  }
}

//char map
const charMapOriginal = {
  "": "#",
  dl: "7",
  dr: "F",
  du: "|",
  lr: "-",
  lu: "J",
  ru: "L",
  x: ".",
};
const charMapFancy = {
  "": "█",
  dl: "╗",
  dr: "╔",
  du: "║",
  lr: "═",
  lu: "╝",
  ru: "╚",
  x: "•",
};
const charMap = charMapFancy;

function toKey(y, x) {
  return y * width + x;
}

function fromKey(key) {
  return [Math.floor(key / width), key % width];
}

const uf = new UnionFind(height * width);

//parse cells to subset of "lrudx"
//for Left Right Up Down Xunknown

const allDirSet = new Set(["l", "r", "u", "d"]);

const grid = [];
for (let y = 0; y < height; y++) {
  const row = [];
  for (let x = 0; x < width; x++) {
    const char = rawGrid[y][x];

    if (char == ".") {
      row.push(new Set(["x"]));
    } else if (char == "|") {
      row.push(new Set(["u", "d"]));
    } else if (char == "-") {
      row.push(new Set(["l", "r"]));
    } else if (char == "F") {
      row.push(new Set(["d", "r"]));
    } else if (char == "7") {
      row.push(new Set(["d", "l"]));
    } else if (char == "L") {
      row.push(new Set(["u", "r"]));
    } else if (char == "J") {
      row.push(new Set(["u", "l"]));
    } else {
      row.push(new Set());
    }
  }
  grid.push(row);
}

function printGrid(h0, h1) {
  if (!h0) h0 = new Set();
  if (!h1) h1 = new Set();
  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) {
      const elem = grid[y][x];
      const key = [...elem].sort().join("");
      if (h0.has(toKey(y, x))) {
        row += `\x1b[0;32m${charMap[key]}\x1b[0m`;
      } else if (h1.has(toKey(y, x))) {
        row += `\x1b[0;33m${charMap[key]}\x1b[0m`;
      } else {
        row += charMap[key];
      }
    }
    console.log(row);
  }
}

function resolveCell(y, x) {
  let hasUp = y > 0 && grid[y - 1][x].has("d");
  let hasDown = y < height - 1 && grid[y + 1][x].has("u");
  let hasLeft = x > 0 && grid[y][x - 1].has("r");
  let hasRight = x < width - 1 && grid[y][x + 1].has("l");

  const connectSet = new Set();
  if (hasUp) connectSet.add("u");
  if (hasDown) connectSet.add("d");
  if (hasLeft) connectSet.add("l");
  if (hasRight) connectSet.add("r");

  //if there's exactly 2, resolve immediatley
  if (connectSet.size == 2) {
    grid[y][x] = connectSet;
    return true;
  }

  let openUp = y > 0 && (grid[y - 1][x].has("d") || grid[y - 1][x].has("x"));
  let openDown =
    y < height - 1 && (grid[y + 1][x].has("u") || grid[y + 1][x].has("x"));
  let openLeft = x > 0 && (grid[y][x - 1].has("r") || grid[y][x - 1].has("x"));
  let openRight =
    x < width - 1 && (grid[y][x + 1].has("l") || grid[y][x + 1].has("x"));

  const blockSet = new Set();
  if (!openUp) blockSet.add("u");
  if (!openDown) blockSet.add("d");
  if (!openLeft) blockSet.add("l");
  if (!openRight) blockSet.add("r");

  const possSet = allDirSet.difference(blockSet);

  //if there's exactly 2, resolve immediatley
  if (possSet.size == 2) {
    grid[y][x] = possSet;
    return true;
  }

  return false;
}

//initial pruning
while (true) {
  let updated = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!grid[y][x].has("x")) continue;

      if (resolveCell(y, x)) {
        updated = true;
      }
    }
  }

  if (!updated) break;
}

const inSegment = new Set();
const endpoints = new Set();

function resolveSegment(y, x) {
  if (inSegment.has(toKey(y, x))) return;

  const inCurrent = new Set();
  const queue = [[y, x]];
  let first = toKey(y, x);
  while (queue.length > 0) {
    const [cY, cX] = queue.shift();
    if (cY < 0 || cY >= height || cX < 0 || cX >= width) continue;

    if (inCurrent.has(toKey(cY, cX))) continue;

    inSegment.add(toKey(cY, cX));
    inCurrent.add(toKey(cY, cX));
    uf.union(first, toKey(cY, cX));

    //unknowns end the search
    if (grid[cY][cX].has("x")) {
      endpoints.add(toKey(cY, cX));
      continue;
    }
    //otherwise add whatever this can connect to
    if (grid[cY][cX].has("l")) queue.push([cY, cX - 1]);
    if (grid[cY][cX].has("r")) queue.push([cY, cX + 1]);
    if (grid[cY][cX].has("u")) queue.push([cY - 1, cX]);
    if (grid[cY][cX].has("d")) queue.push([cY + 1, cX]);
  }

  return inCurrent;
}

//resolve initial segments
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const key = toKey(y, x);
    if (!inSegment.has(key) && !grid[y][x].has("x")) resolveSegment(y, x);
  }
}

function getNumPaths(start, end) {
  const visited = new Set([start]);

  function dfs(key) {
    if (key === end) return 1;

    const [cY, cX] = fromKey(key);

    const offsets = [
      [cY, cX + 1],
      [cY, cX - 1],
      [cY + 1, cX],
      [cY - 1, cX],
    ].filter(([_y, _x]) => !(_y < 0 || _y >= height || _x < 0 || _x >= width));

    let count = 0;
    for (const [oY, oX] of offsets) {
      const oKey = toKey(oY, oX);

      if (visited.has(oKey)) continue;
      if (endpoints.has(oKey) && oKey !== end) continue;
      if (inSegment.has(oKey) && oKey !== end) continue;

      visited.add(oKey);
      count += dfs(oKey);
      visited.delete(oKey); // backtrack
    }
    return count;
  }

  return dfs(start);
}

function getShortestPath(start, end) {
  let parent = {};
  parent[start] = null;
  let seen = new Set();
  const queue = [start];
  while (queue.length > 0) {
    const key = queue.shift();
    const [cY, cX] = fromKey(key);
    if (seen.has(key)) continue;
    seen.add(key);

    const offsets = [
      [cY, cX + 1],
      [cY, cX - 1],
      [cY + 1, cX],
      [cY - 1, cX],
    ].filter(([_y, _x]) => !(_y < 0 || _y >= height || _x < 0 || _x >= width));

    for (const [oY, oX] of offsets) {
      const oKey = toKey(oY, oX);

      //throw out if an endpoint that is not the end
      if (endpoints.has(oKey) && oKey != end) continue;

      //throw out if it's part of a segment
      if (inSegment.has(oKey) && oKey != end) continue;

      //has this been seen before?
      if (!seen.has(oKey)) {
        parent[oKey] = key;
        queue.push(oKey);
      }
    }
  }

  //trace back the path
  const path = [];
  let next = end;
  while (next != null) {
    path.push(next);
    next = parent[next];
  }
  return path;
}

function resolvePath(path) {
  //path is from candidate to key
  //iterate this in pairs
  for (let current = 0; current < path.length - 1; current++) {
    let next = current + 1;

    let [nKY, nKX] = fromKey(path[next]);
    let [cKY, cKX] = fromKey(path[current]);

    //temporaily set the next key to all directions
    grid[nKY][nKX] = allDirSet;

    //force resolve the current
    resolveCell(cKY, cKX);

    //reset the next key
    grid[nKY][nKX] = new Set(["x"]);
  }

  //resolve the last element (key)
  const [y, x] = fromKey(path[path.length - 1]);
  resolveCell(y, x);

  //remove all from endpoints
  //and add all to the same uf
  for (let pKey of path) {
    endpoints.delete(pKey);
    uf.union(path[0], pKey);
  }
}

function getEndpointCandidates(key) {
  const [y, x] = fromKey(key);

  //look for all accesible points that are either other endpoints
  //or not part of a segment
  let candidates = new Set();
  let seen = new Set();
  const queue = [[y, x]];
  while (queue.length > 0) {
    const [cY, cX] = queue.shift();
    if (seen.has(toKey(cY, cX))) continue;
    seen.add(toKey(cY, cX));

    const offsets = [
      [cY, cX + 1],
      [cY, cX - 1],
      [cY + 1, cX],
      [cY - 1, cX],
    ].filter(([_y, _x]) => !(_y < 0 || _y >= height || _x < 0 || _x >= width));

    for (const [oY, oX] of offsets) {
      //endpoints that aren't part of the same segment
      if (
        endpoints.has(toKey(oY, oX)) &&
        uf.find(toKey(oY, oX)) != uf.find(key)
      ) {
        candidates.add(toKey(oY, oX));
      }

      //other non-segment positions that is not an obstacle
      else if (!inSegment.has(toKey(oY, oX)) && grid[oY][oX].size > 0) {
        queue.push([oY, oX]);
      }
    }
  }
  return candidates;
}

function resolveNaiveEndpoint(key) {
  if (!endpoints.has(key)) return false;

  const candidates = getEndpointCandidates(key);
  // if there is only one candidate
  // and there is only one possible path
  if (candidates.size == 1) {
    const candidate = [...candidates][0];
    if (getNumPaths(key, candidate) == 1) {
      const path = getShortestPath(key, candidate);
      resolvePath(path);
      return true;
    }
  }

  return false;
}

//identify problem regions and interate-fix them
while (true) {
  let progress = false;

  let regions = [];
  let inRegion = new Set();

  for (const endpoint of endpoints) {
    if (inRegion.has(endpoint)) continue;

    const regionMembers = new Set();
    //flood fill to find problem region
    const queue = [endpoint];
    while (queue.length > 0) {
      const qKey = queue.shift();
      const [cY, cX] = fromKey(qKey);
      if (regionMembers.has(qKey)) continue;
      regionMembers.add(qKey);
      inRegion.add(qKey);

      const offsets = [
        [cY, cX + 1],
        [cY, cX - 1],
        [cY + 1, cX],
        [cY - 1, cX],
      ].filter(
        ([_y, _x]) => !(_y < 0 || _y >= height || _x < 0 || _x >= width),
      );

      for (const [oY, oX] of offsets) {
        const oKey = toKey(oY, oX);

        //throw out if it's part of a segment but not an endpoint
        if (inSegment.has(oKey) && !endpoints.has(oKey)) continue;

        queue.push(oKey);
      }
    }
    regions.push(regionMembers);
  }

  //resolve regions
  for (const region of regions) {
    const regionEndpoints = endpoints.intersection(region);

    // try naive resolution on all endpoints
    for (const endpoint of regionEndpoints) {
      if (resolveNaiveEndpoint(endpoint)) {
        progress = true;
      }
    }

    //let us break the problem down further
    if (progress) continue;
  }

  if (!progress) break;
}

//trace the first segment
inSegment.clear();
const firstSeg = resolveSegment(0, 0);

printGrid(endpoints, firstSeg);

let baseTimeTable = {
  du: 2,
  lr: 3,
  dr: 5,
  dl: 7,
  ru: 11,
  lu: 13,
  "": 0,
};

let score = 0;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    if (grid[y][x].has("x")) continue;
    const base = baseTimeTable[[...grid[y][x]].sort().join("")];
    score += (y + 1000 * x + 1) * base;
  }
}
console.log(score);
