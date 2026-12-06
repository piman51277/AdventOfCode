const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n");
input.pop();

const connections = {};

for (const line of input) {
  let [source, others] = line.split("-");
  others = others.split(",");
  connections[source] = others;
}

//fully resolve connections
for (const key in connections) {
  const entries = connections[key];
  for (const other of entries) {
    if (!connections[other]) {
      connections[other] = [];
    }

    if (!connections[other].includes(key)) {
      connections[other].push(key);
    }
  }
}

//remap contents to sets
for (const key in connections) {
  connections[key] = new Set(connections[key]);
}

const corners = new Set();
const edges = new Set();
const interior = new Set();

for (const key in connections) {
  const entries = connections[key];

  if (entries.size == 3) {
    edges.add(key);
  } else if (entries.size == 2) {
    corners.add(key);
  } else {
    interior.add(key);
  }
}

const edgeLen = Math.sqrt(Object.keys(connections).length);
console.log(edgeLen);

const grid = [];
for (let i = 0; i < edgeLen; i++) {
  let temp = [];
  for (let j = 0; j < edgeLen; j++) {
    temp.push(null);
  }
  grid.push(temp);
}

const seen = new Set();
grid[0][0] = [...corners][0];
seen.add([...corners][0]);

//populate edges and corners
const pass0 = edges.union(corners);
let queue = [
  [0, 1],
  [1, 0],
];
while (queue.length > 0) {
  const [cX, cY] = queue.pop();
  if (grid[cX][cY] != null) {
    continue;
  }

  const neighbors = [
    [cX - 1, cY],
    [cX + 1, cY],
    [cX, cY - 1],
    [cX, cY + 1],
  ].filter((_) => {
    if (
      !(_[0] == 0 || _[0] == edgeLen - 1 || _[1] == 0 || _[1] == edgeLen - 1)
    ) {
      return false;
    }
    if (_[0] < 0 || _[0] >= edgeLen || _[1] < 0 || _[1] >= edgeLen)
      return false;
    return grid[_[0]][_[1]] != null;
  });

  const nnames = neighbors.map((_) => grid[_[0]][_[1]]);

  //invar at least one neighbor non-null
  let isect = connections[nnames[0]];
  for (let i = 1; i < nnames.length; i++) {
    isect = isect.intersection(connections[nnames[i]]);
  }
  isect = isect.intersection(pass0).difference(seen);

  //exception for 1,0
  if (cX == 1 && cY == 0) {
    grid[cX][cY] = [...isect][0];
  } else if (isect.size != 1) {
    console.log("FUCK!", cX, cY, isect);
    break;
  } else {
    grid[cX][cY] = [...isect][0];
  }
  seen.add([...isect][0]);

  //add neighbors to queue
  const nextNeighbors = [
    [cX - 1, cY],
    [cX + 1, cY],
    [cX, cY - 1],
    [cX, cY + 1],
  ].filter((_) => {
    if (
      !(_[0] == 0 || _[0] == edgeLen - 1 || _[1] == 0 || _[1] == edgeLen - 1)
    ) {
      return false;
    }
    if (_[0] < 0 || _[0] >= edgeLen || _[1] < 0 || _[1] >= edgeLen)
      return false;
    return grid[_[0]][_[1]] == null;
  });

  queue = queue.concat(nextNeighbors);
}

const mX = Math.floor(edgeLen / 2);

//only do interior points, flood-fill
//populate edges and corners
queue.push([1, 1]);
while (queue.length > 0) {
  const [cX, cY] = queue.pop();
  if (grid[cX][cY] != null) {
    continue;
  }

  const neighbors = [
    [cX - 1, cY],
    [cX + 1, cY],
    [cX, cY - 1],
    [cX, cY + 1],
  ].filter((_) => {
    if (_[0] < 0 || _[1] < 0) return false;
    if (_[0] >= edgeLen || _[1] >= edgeLen) return false;
    return grid[_[0]][_[1]] != null;
  });

  const nnames = neighbors.map((_) => grid[_[0]][_[1]]);

  //invar at least one neighbor non-null
  let isect = connections[nnames[0]];
  for (let i = 1; i < nnames.length; i++) {
    isect = isect.intersection(connections[nnames[i]]);
  }
  isect = isect.intersection(interior).difference(seen);

  //exception for 1,0
  if (cX == 1 && cY == 0) {
    grid[cX][cY] = [...isect][0];
  } else if (isect.size != 1) {
    console.log("FUCK!", cX, cY, isect);
    break;
  } else {
    grid[cX][cY] = [...isect][0];
  }
  seen.add([...isect][0]);

  if (cX == mX && cY == mX) {
    console.log([...isect][0]);
    break;
  }

  //add neighbors to queue
  const nextNeighbors = [
    [cX - 1, cY],
    [cX + 1, cY],
    [cX, cY - 1],
    [cX, cY + 1],
  ].filter((_) => {
    if (_[0] < 0 || _[1] < 0) return false;
    if (_[0] >= edgeLen || _[1] >= edgeLen) return false;
    return grid[_[0]][_[1]] == null;
  });

  queue = queue.concat(nextNeighbors);
}
