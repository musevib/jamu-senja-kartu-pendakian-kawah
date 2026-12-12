// The crater path: eight rows of rooms climbing to the boss. Each room
// links to one or two rooms in the row above, so the climb forks and the
// player chooses a line: fights for cards, a pasar for gold, a warung to
// mend, an elite for a relic, or a strange event on the trail.

export const ROWS = 8; // rows 0..7, then the boss row

export const NODE_LABEL = {
  battle: 'Bertarung',
  elite: 'Elite',
  pasar: 'Pasar',
  warung: 'Warung',
  event: 'Peristiwa',
  boss: 'Naga Kawah',
};

export const NODE_ICON = {
  battle: '⚔',
  elite: '♜',
  pasar: '◉',
  warung: '♥',
  event: '?',
  boss: '☠',
};

function rowType(rng, row, col, count) {
  if (row === 0) return 'battle';
  const roll = rng.next();
  if (row >= 3 && roll < 0.16) return 'elite';
  if (roll < 0.30) return 'pasar';
  if (roll < 0.44) return 'warung';
  if (roll < 0.58) return 'event';
  return 'battle';
}

export function generateMap(rng) {
  const nodes = [];
  const rows = [];
  let id = 0;
  for (let row = 0; row < ROWS; row += 1) {
    const count = row === 0 ? 3 : rng.int(3, 4);
    const line = [];
    for (let col = 0; col < count; col += 1) {
      const node = {
        id: id++, row, col, count,
        type: rowType(rng, row, col, count),
        edges: [], visited: false,
        x: count === 1 ? 0.5 : 0.12 + (0.76 * col) / (count - 1) + rng.int(-2, 2) / 100,
      };
      // Guarantee at least one warung and one pasar on the middle rows.
      if (row === 3 && col === 0) node.type = 'warung';
      if (row === 4 && col === count - 1) node.type = 'pasar';
      if (row === 6 && col === 1) node.type = 'warung';
      nodes.push(node);
      line.push(node);
    }
    rows.push(line);
  }
  const boss = {
    id: id++, row: ROWS, col: 0, count: 1, type: 'boss',
    edges: [], visited: false, x: 0.5,
  };
  nodes.push(boss);
  rows.push([boss]);

  // Link each room upward: nearest column, plus a fork when the rng agrees.
  for (let row = 0; row < ROWS; row += 1) {
    const above = rows[row + 1];
    for (const node of rows[row]) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].id);
    }
    // No orphan above: every room in the next row gets at least one path in.
    for (const up of above) {
      if (!rows[row].some((n) => n.edges.includes(up.id))) {
        const nearest = rows[row].slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.edges.push(up.id);
      }
    }
  }
  return { nodes, rows, bossId: boss.id };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

/** Rooms the player may enter next: row 0 at the start, else the current room's edges. */
export function reachable(map, currentId) {
  if (currentId === null || currentId === undefined) return map.rows[0].map((n) => n.id);
  return nodeById(map, currentId).edges.slice();
}
