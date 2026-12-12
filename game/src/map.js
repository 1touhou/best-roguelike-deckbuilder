// The descent map: a branching graph of rooms, thirteen floors deep, ending
// at the Keeper of the Deep Index. Paths cross, so route choice matters —
// elites for relics, rest sites to heal, shops to spend, events to gamble.

export const NODE_TYPES = {
  battle: { name: 'Battle', icon: 'swords', hue: 350 },
  elite: { name: 'Elite', icon: 'skull', hue: 280 },
  event: { name: 'Unknown', icon: 'question', hue: 160 },
  shop: { name: 'Shop', icon: 'coin', hue: 45 },
  rest: { name: 'Rest Site', icon: 'campfire', hue: 25 },
  treasure: { name: 'Treasure', icon: 'chest', hue: 50 },
  boss: { name: 'The Keeper', icon: 'crown', hue: 230 },
};

export const FLOORS = 13; // rows 0..12, then the boss row

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < FLOORS; r++) {
    const width = r === 0 ? 3 : rng.int(3, 5);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({ id: `n${r}-${i}`, row: r, col: i, type: 'battle', next: [], x: 0, y: 0 });
    }
    rows.push(row);
  }
  // Lay out columns evenly with seeded jitter so paths look hand-drawn.
  for (const row of rows) {
    row.forEach((node, i) => {
      node.x = (i + 1) / (row.length + 1) + (rng.next() - 0.5) * 0.05;
      node.y = node.row / FLOORS;
    });
  }
  // Connect each node upward to 1-3 nodes in the next row near its column,
  // then repair any orphan so every room is reachable from below.
  for (let r = 0; r < FLOORS - 1; r++) {
    const cur = rows[r];
    const nxt = rows[r + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const count = rng.weighted([[1, 3], [2, 5], [3, 2]]);
      node.next = sorted.slice(0, Math.min(count, nxt.length)).map((n) => n.id);
    }
    for (const target of nxt) {
      if (!cur.some((n) => n.next.includes(target.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const boss = { id: 'boss', row: FLOORS, col: 0, type: 'boss', next: [], x: 0.5, y: 1 };
  for (const node of rows[FLOORS - 1]) node.next = ['boss'];

  assignTypes(rng, rows);
  const nodes = {};
  for (const row of rows) for (const n of row) nodes[n.id] = n;
  nodes.boss = boss;
  return { rows, nodes, boss };
}

function assignTypes(rng, rows) {
  for (const row of rows) {
    for (const node of row) {
      const r = node.row;
      if (r === 0) { node.type = 'battle'; continue; }
      if (r === FLOORS - 1) { node.type = 'rest'; continue; } // breathe before the boss
      if (r === 6) { node.type = rng.chance(0.6) ? 'treasure' : 'event'; continue; }
      node.type = rng.weighted([
        ['battle', 46], ['event', 18], ['elite', r >= 4 ? 13 : 0],
        ['shop', 9], ['rest', 12], ['treasure', 2],
      ]);
    }
  }
  // Guarantee at least two shops and three rest sites somewhere on the map.
  ensureCount(rng, rows, 'shop', 2);
  ensureCount(rng, rows, 'rest', 4);
  ensureCount(rng, rows, 'elite', 3);
}

function ensureCount(rng, rows, type, want) {
  const all = rows.flat().filter((n) => n.row > 0 && n.row < FLOORS - 1);
  let have = all.filter((n) => n.type === type).length;
  let guard = 0;
  while (have < want && guard++ < 100) {
    const node = rng.pick(all);
    if (node.type === 'battle' || node.type === 'event') {
      node.type = type;
      have++;
    }
  }
}

// Nodes the player may move to: row 0 at the start, else the current node's exits.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const cur = map.nodes[currentId];
  return cur ? cur.next.slice() : [];
}
