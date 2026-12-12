const fs = require("fs");
const input = fs.readFileSync("input.txt", "utf8").split("\n\n\n");

let rooms = {};
let roomIds = [];

for (const testcase of input) {
  const [roomLine, resursiveMode, mundaneMode] = testcase.split("\n\n");
  const roomId = roomLine.split(" ")[1][1];
  rooms[roomId] = {
    recurse: resursiveMode.split("\n").map((k) => k.split("")),
    normal: mundaneMode.split("\n").map((k) => k.split("")),
  };
  roomIds.push(roomId);
}

function getShortestPathLen(grid, start, end) {
  const key = (y, x) => [y, x].join(",");

  let seen = new Set();
  const queue = [[start, 0]];
  while (queue.length > 0) {
    const [coord, dist] = queue.shift();
    const [y, x] = coord;

    if (seen.has(key(y, x))) continue;
    seen.add(key(y, x));

    const neighbors = [
      x > 0 ? [y, x - 1] : null,
      x < grid[0].length - 1 ? [y, x + 1] : null,
      y > 0 ? [y - 1, x] : null,
      y < grid.length - 1 ? [y + 1, x] : null,
    ].filter((k) => k !== null && grid[k[0]][k[1]] == ".");

    for (const nei of neighbors) {
      queue.push([nei, dist + 1]);
      if (nei[0] == end[0] && nei[1] == end[1]) {
        return dist + 1;
      }
    }
  }

  return Infinity;
}

const edgeMaps = {};

for (const roomId in rooms) {
  const normal = rooms[roomId].normal;

  //UDLR
  const middle = (normal.length - 1) / 2;
  const edge = normal.length - 1;

  const L = [middle, 0];
  const U = [0, middle];
  const D = [edge, middle];
  const R = [middle, edge];

  let paths = {};
  paths["LR"] = getShortestPathLen(normal, L, R);
  paths["RL"] = getShortestPathLen(normal, L, R);
  paths["LU"] = getShortestPathLen(normal, L, U);
  paths["UL"] = getShortestPathLen(normal, L, U);
  paths["LD"] = getShortestPathLen(normal, L, D);
  paths["DL"] = getShortestPathLen(normal, L, D);
  paths["UD"] = getShortestPathLen(normal, U, D);
  paths["DU"] = getShortestPathLen(normal, U, D);
  paths["UR"] = getShortestPathLen(normal, U, R);
  paths["RU"] = getShortestPathLen(normal, U, R);
  paths["DR"] = getShortestPathLen(normal, D, R);
  paths["RD"] = getShortestPathLen(normal, D, R);

  let newPaths = {};
  for (const ket in paths) {
    if (paths[ket] != Infinity) {
      newPaths[ket] = paths[ket];
    }
  }
  edgeMaps[roomId] = newPaths;
}

//nodes are notated [y,x, {UPLR}]

const roomTransisitions = {
  L: "R",
  R: "L",
  U: "D",
  D: "U",
};

const moves = "LRUD".split("");

const roomOffsets = {
  R: [0, 1],
  U: [-1, 0],
  D: [1, 0],
  L: [0, -1],
};

function getShortestPath(grid, maps, start, end) {
  const key = (y, x, d) => [y, x, d].join(",");

  let seen = new Set();
  const queue = [[start, 0]];
  while (queue.length > 0) {
    const [coord, dist] = queue.shift();
    const [y, x, d] = coord;
    const roomId = grid[y][x];

    if (y == end[0] && x == end[1] && d == end[2]) {
      return dist;
    }

    if (seen.has(key(y, x, d))) continue;
    seen.add(key(y, x, d));

    //try all moves
    for (const move of moves) {
      //first see if it's a room transistion
      if (d == move) {
        const [dY, dX] = roomOffsets[move];
        const nY = y + dY;
        const nX = x + dX;

        //if this would move out of bounds give up
        if (nY < 0 || nY >= grid.length || nX < 0 || nX >= grid.length)
          continue;

        //otherwise add 1 to dist and queue
        queue.push([[nY, nX, roomTransisitions[move]], dist + 1]);
      } else {
        //it's a move within a room
        const cost = maps[roomId][`${d}${move}`];
        if (cost == undefined) continue; //it can be impossible
        queue.push([[y, x, move], dist + cost]);
      }
    }
  }
}

//compute paths for each recurse level
const cache = [{}];

//copy the edge maps into the cache
for (const key in edgeMaps) {
  cache[0][key] = edgeMaps[key];
}

function getPaths(grid, maps) {
  //UDLR
  const middle = (grid.length - 1) / 2;
  const edge = grid.length - 1;

  const L = [middle, 0, "L"];
  const U = [0, middle, "U"];
  const D = [edge, middle, "D"];
  const R = [middle, edge, "R"];

  let paths = {};
  paths["LR"] = getShortestPath(grid, maps, L, R);
  paths["RL"] = getShortestPath(grid, maps, L, R);
  paths["LU"] = getShortestPath(grid, maps, L, U);
  paths["UL"] = getShortestPath(grid, maps, L, U);
  paths["LD"] = getShortestPath(grid, maps, L, D);
  paths["DL"] = getShortestPath(grid, maps, L, D);
  paths["UD"] = getShortestPath(grid, maps, U, D);
  paths["DU"] = getShortestPath(grid, maps, U, D);
  paths["UR"] = getShortestPath(grid, maps, U, R);
  paths["RU"] = getShortestPath(grid, maps, U, R);
  paths["DR"] = getShortestPath(grid, maps, D, R);
  paths["RD"] = getShortestPath(grid, maps, D, R);

  let newPaths = {};
  for (const ket in paths) {
    if (paths[ket] != undefined) {
      newPaths[ket] = paths[ket];
    }
  }

  return newPaths;
}

for (let reclevel = 1; reclevel <= 9; reclevel++) {
  cache[reclevel] = {};
  for (const key of roomIds) {
    //grab the recursive def
    const grid = rooms[key].recurse;
    cache[reclevel][key] = getPaths(grid, cache[reclevel - 1]);
  }
}

console.log(cache[9]["T"]["LR"]);
