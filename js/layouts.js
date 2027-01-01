import { LEVEL } from './levels.js';
import { SHAPES } from './shapes.js';

// Plateaux. Les coordonnées sont en demi-tuiles : une tuile occupe 2 × 2.
// Un bloc = [x, y, largeur, hauteur, niveau], en tuiles entières ou demies.
const blocks = list => list.flatMap(([x, y, w, h, z]) => {
  const out = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push({ x: (x + i) * 2, y: (y + j) * 2, z });
  return out;
});
// Rangées centrées sur un axe : [y, largeur]
const rows = (cx, z, list) => list.map(([y, w]) => [cx - w / 2, y, w, 1, z]);
const mirror = (width, list) => list.flatMap(b => [b, [width - b[0] - b[2], b[1], b[2], b[3], b[4]]]);
// Plan dessiné : # = une tuile ; le décalage (en tuiles) sert aux étages à cheval.
const plan = (z, lines, dx = 0, dy = 0) => lines.flatMap((l, y) => [...l].flatMap((c, x) => (c === '#' ? [[x + dx, y + dy, 1, 1, z]] : [])));

export const LEVELS = ['Facile', 'Moyen', 'Difficile'];
const CLASSICS = [
  {
    id: 'jardin', name: 'Jardin',
    tiles: blocks([
      [0, 0, 6, 2, 0], [0, 2, 2, 3, 0], [4, 2, 2, 3, 0], [0, 5, 6, 2, 0],
      [0, 0, 2, 2, 1], [4, 0, 2, 2, 1], [0, 5, 2, 2, 1], [4, 5, 2, 2, 1],
      [.5, .5, 1, 1, 2], [4.5, .5, 1, 1, 2], [.5, 5.5, 1, 1, 2], [4.5, 5.5, 1, 1, 2],
    ]),
  },
  {
    id: 'pagode', name: 'Pagode',
    tiles: blocks([
      ...rows(3, 0, [[0, 2], [1, 4], [2, 2], [3, 4], [4, 6], [5, 4], [6, 6], [7, 6]]),
      ...rows(3, 1, [[1, 2], [3, 2], [4, 4], [5, 2], [6, 4], [7, 4]]),
      ...rows(3, 2, [[4, 2], [5, 2], [6, 2], [7, 2]]),
    ]),
  },
  {
    id: 'papillon', name: 'Papillon',
    tiles: blocks([
      [3, 1, 1, 8, 0], [3, 2, 1, 4, 1],
      ...mirror(7, [
        [0, 0, 2, 1, 0], [0, 1, 3, 3, 0], [1, 4, 2, 1, 0], [0, 5, 3, 2, 0], [0, 7, 2, 1, 0],
        [0, 1, 2, 3, 1], [.5, 5, 2, 2, 1],
        [.5, 1.5, 1, 2, 2], [1, 5.5, 1, 1, 2],
      ]),
    ]),
  },
  {
    id: 'torii', name: 'Torii',
    tiles: blocks([
      ...plan(0, ['#######', '#######', '.#...#.', '.#####.', '.#...#.', '.#...#.', '.#...#.', '##...##']),
      ...plan(1, ['.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#...#.'], 0, 2),
      ...plan(1, ['#######'], 0, .5), ...plan(2, ['.#####.'], 0, .5), ...plan(3, ['..###..'], 0, .5),
    ]),
  },
  {
    id: 'coeur', name: 'Cœur',
    tiles: blocks([
      ...plan(0, ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...']),
      ...plan(1, ['.......', '.##.##.', '.#####.', '.#####.', '..###..', '...#...']),
      ...plan(2, ['.......', '.......', '..#.#..', '..###..', '...#...']),
    ]),
  },
  {
    id: 'lune', name: 'Lune',
    tiles: blocks([
      ...plan(0, ['..####', '.####.', '####..', '###...', '###...', '###...', '####..', '.####.', '..####']),
      ...plan(1, ['..##..', '.###..', '.##...', '##....', '##....', '##....', '.##...', '.###..', '..##..']),
      ...plan(2, ['......', '......', '.#....', '.#....', '.#....', '.#....', '.#....']),
      [4.5, 4, 1, 1, 0], [4.5, 4, 1, 1, 1],
    ]),
  },
  {
    id: 'lanterne', name: 'Lanterne',
    tiles: blocks([
      ...rows(3, 0, [[0, 2], [1, 4], [2, 6], [3, 6], [4, 6], [5, 6], [6, 4], [7, 2], [8, 1], [9, 1]]),
      ...rows(3, 1, [[1, 2], [2, 4], [3, 4], [4, 4], [5, 4], [6, 2]]),
      ...rows(3, 2, [[2, 2], [3, 2], [4, 2], [5, 2]]),
      ...rows(3, 3, [[3, 2], [4, 2]]),
    ]),
  },
  {
    id: 'poisson', name: 'Poisson',
    tiles: blocks([
      ...plan(0, ['#...##..', '##.####.', '########', '.#######', '########', '##.####.', '#...##..']),
      ...plan(1, ['........', '#...##..', '.#.####.', '..#####.', '.#.####.', '#...##..']),
      ...plan(2, ['........', '........', '....##..', '...###..', '....##..']),
      [4, 3, 1, 1, 3],
    ]),
  },
  {
    id: 'dragon', name: 'Dragon',
    tiles: blocks([
      ...plan(0, ['.#####.', '#######', '##.....', '######.', '.######', '.....##', '#######', '######.', '#......']),
      ...plan(1, ['.......', '.#####.', '#......', '.####..', '..####.', '......#', '.#####.', '#......']),
      ...plan(2, ['..###..'], 0, 1), ...plan(2, ['..###..'], 0, 3.5), ...plan(2, ['..###..'], 0, 6),
    ]),
  },
  {
    id: 'pyramide', name: 'Pyramide',
    tiles: blocks([[0, 0, 7, 7, 0], [1, 1, 5, 5, 1], [2, 2, 3, 3, 2], [3, 3, 1, 1, 3]]),
  },
  {
    id: 'forteresse', name: 'Forteresse',
    tiles: blocks([
      ...plan(0, ['###.###', '#######', '#######', '.#####.', '.#####.', '.#####.', '#######', '###.###', '###.###']),
      ...mirror(7, [[.5, .5, 2, 2, 1], [.5, 6.5, 2, 2, 1], [1, 1, 1, 1, 2], [1, 7, 1, 1, 2]]),
      [2, 3, 3, 3, 1], [2.5, 3.5, 2, 2, 2], [3, 4, 1, 1, 3],
    ]),
  },
  {
    id: 'croix', name: 'Croix',
    tiles: blocks([
      ...plan(0, ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..']),
      ...plan(1, ['...#...', '..###..', '.#####.', '..###..', '...#...'], 0, 1),
      ...plan(2, ['...#...', '..###..', '...#...'], 0, 2),
      ...plan(3, ['...#...'], 0, 3),
    ]),
  },
  {
    id: 'etoile', name: 'Étoile',
    tiles: blocks([
      ...rows(3.5, 0, [[0, 1], [1, 3], [2, 7], [3, 5], [4, 5], [5, 7], [6, 3], [7, 1]]),
      ...rows(3.5, 1, [[1, 1], [2, 5], [3, 3], [4, 3], [5, 5], [6, 1]]),
      ...rows(3.5, 2, [[2, 3], [3, 3], [4, 3], [5, 3]]),
    ]),
  },
  {
    id: 'vase', name: 'Vase',
    tiles: blocks([
      ...rows(3, 0, [[0, 4], [1, 2], [2, 4], [3, 6], [4, 6], [5, 6], [6, 4], [7, 2], [8, 4]]),
      ...rows(3, 1, [[0, 2], [2, 2], [3, 4], [4, 4], [5, 4], [6, 2], [8, 2]]),
      ...rows(3, 2, [[3, 2], [4, 2], [5, 2]]),
    ]),
  },
  {
    id: 'spirale', name: 'Spirale',
    tiles: blocks([
      ...plan(0, ['#######', '......#', '#####.#', '#...#.#', '#.###.#', '#.....#', '#######']),
      ...plan(1, ['#######', '......#', '#####.#', '#...#.#', '#.###.#', '#.....#', '#######']),
    ]),
  },
  {
    id: 'sapin', name: 'Sapin',
    tiles: blocks([
      ...rows(3.5, 0, [[0, 1], [1, 3], [2, 5], [3, 3], [4, 5], [5, 7], [6, 1], [7, 1], [8, 3]]),
      ...rows(3.5, 1, [[1, 1], [2, 3], [3, 1], [4, 3], [5, 5]]),
      ...rows(3.5, 2, [[2, 1], [4, 1], [5, 3]]),
      ...rows(3.5, 3, [[5, 1]]),
    ]),
  },
  {
    id: 'diamant', name: 'Diamant',
    tiles: blocks([
      ...rows(4, 0, [[0, 4], [1, 6], [2, 8], [3, 8], [4, 6], [5, 4], [6, 2], [7, 2]]),
      ...rows(4, 1, [[1, 4], [2, 6], [3, 6], [4, 4], [5, 2]]),
      ...rows(4, 2, [[2, 4], [3, 4], [4, 2]]),
    ]),
  },
  {
    id: 'couronne', name: 'Couronne',
    tiles: blocks([
      ...plan(0, ['#..#..#', '#.###.#', '#######', '#######', '#######']),
      ...plan(1, ['#..#..#', '#######', '.#####.', '#######'], 0, 1),
      ...plan(2, ['.#.#.#.', '...#...', '..###..'], 0, 2),
    ]),
  },
  {
    id: 'sablier', name: 'Sablier',
    tiles: blocks([
      ...rows(3.5, 0, [[0, 7], [1, 7], [2, 5], [3, 3], [4, 1], [5, 3], [6, 5], [7, 7], [8, 7]]),
      ...rows(3.5, 1, [[0, 5], [1, 5], [2, 3], [3, 1], [5, 1], [6, 3], [7, 5], [8, 5]]),
      ...rows(3.5, 2, [[0, 3], [1, 3], [2, 1], [7, 3], [8, 3]]),
    ]),
  },
  {
    id: 'temple', name: 'Temple',
    tiles: blocks([
      ...plan(0, ['...##...', '..####..', '.######.', '########', '##.##.##', '##.##.##', '##.##.##', '########']),
      ...plan(1, ['...##...', '..####..', '.######.', '##.##.##', '##.##.##', '##.##.##', '########'], 0, 1),
      ...plan(2, ['...##...', '..####..'], 0, 2),
      ...plan(2, ['.######.'], 0, 7),
    ]),
  },
  {
    id: 'arene', name: 'Arène',
    tiles: blocks([
      [0, 0, 8, 2, 0], [0, 7, 8, 2, 0], [0, 2, 2, 5, 0], [6, 2, 2, 5, 0],
      [.5, .5, 7, 1, 1], [.5, 7.5, 7, 1, 1], [.5, 1.5, 1, 6, 1], [6.5, 1.5, 1, 6, 1],
      [.5, .5, 1, 1, 2], [6.5, .5, 1, 1, 2], [.5, 7.5, 1, 1, 2], [6.5, 7.5, 1, 1, 2],
      [3, 3.5, 2, 2, 0], [3, 4, 2, 1, 1],
    ]),
  },
  {
    id: 'chat', name: 'Chat',
    tiles: blocks([
      ...plan(0, ['#.....#', '##...##', '#######', '#######', '#######', '.#####.', '..###..']),
      ...plan(1, ['#.....#', '.#####.', '.##.##.', '.#####.', '..###..'], 0, 1),
      ...plan(2, ['..#.#..', '.......', '..###..', '...#...'], 0, 2),
    ]),
  },
  {
    id: 'jonque', name: 'Jonque',
    tiles: blocks([
      ...plan(0, ['...#....', '...##...', '...###..', '...####.', '...#....', '########', '.######.', '..####..']),
      ...plan(1, ['...##...', '...###..', '........', '.######.', '..####..', '...##...'], 0, 2),
      ...plan(2, ['...##...', '........', '..####..', '...##...'], 0, 3),
    ]),
  },
  {
    id: 'champignon', name: 'Champignon',
    tiles: blocks([
      ...rows(3.5, 0, [[0, 3], [1, 5], [2, 7], [3, 7], [4, 3], [5, 3], [6, 3]]),
      ...rows(3.5, 1, [[1, 3], [2, 5], [3, 5], [4, 1], [5, 1], [6, 1]]),
      ...rows(3.5, 2, [[2, 3], [3, 3]]),
      ...rows(3.5, 3, [[3, 1]]),
    ]),
  },
  {
    id: 'montagne', name: 'Montagne',
    tiles: blocks([
      ...plan(0, ['.#......', '###..#..', '####.###', '########', '########', '########']),
      ...plan(1, ['.#......', '###..#..', '####.###', '########'], 0, 1),
      ...plan(2, ['.#......', '.##..#..', '###..##.'], 0, 2),
      ...plan(3, ['.#......'], 0, 4),
    ]),
  },
  {
    id: 'palais', name: 'Palais',
    tiles: blocks([[0, 0, 7, 9, 0], [.5, .5, 6, 8, 1], [2, 2, 3, 5, 2], [3, 3.5, 1, 2, 3]]),
  },
  {
    id: 'tortue', name: 'Tortue', turns: true,
    tiles: blocks([
      ...rows(7, 0, [[0, 12], [1, 8], [2, 10], [3, 12], [4, 12], [5, 10], [6, 8], [7, 12]]),
      [0, 3.5, 1, 1, 0], [13, 3.5, 2, 1, 0],
      [4, 1, 6, 6, 1], [5, 2, 4, 4, 2], [6, 3, 2, 2, 3], [6.5, 3.5, 1, 1, 4],
    ]),
  },
];

/**
 * Met une silhouette en relief : plus on est loin du bord, plus la pile est haute.
 * Les dessins fins sont épaissis, pour qu'une table compte toujours assez de tuiles.
 */
function pile(drawing) {
  const g = drawing.split('/').map(l => [...l]);
  const cells = g.flatMap((l, y) => l.flatMap((c, x) => (c === '.' ? [] : [{ x, y, fixed: +c || 0, h: 1 }])));
  const at = new Map(cells.map(c => [`${c.x},${c.y}`, c])), near = c => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => at.get(`${c.x + i},${c.y + j}`));
  for (let z = 1; z < 4; z++) for (const c of cells.filter(c => c.h === z && near(c).every(n => n?.h >= z))) c.h++;
  const total = () => cells.reduce((s, c) => s + c.h, 0);
  for (const c of cells) if (c.fixed) c.h = c.fixed;
  while (total() < 50) for (const c of cells) if (total() < 50 || near(c).filter(Boolean).length > 1) c.h++;
  // Nombre pair : on ajoute ou on retire une tuile au sommet
  if (total() % 2) { const top = cells.reduce((a, c) => (c.h > a.h ? c : a)); top.h += top.h > 2 ? -1 : 1; }
  return cells.flatMap(c => Array.from({ length: c.h }, (_, z) => ({ x: c.x * 2, y: c.y * 2, z })));
}
const slug = s => s.normalize('NFD').replace(/[^\w]+/g, '').toLowerCase();

/** Toutes les tables : { id, name, group, level, tiles }. */
export const LAYOUTS = [
  ...CLASSICS.map(l => ({ ...l, group: 'Classiques' })),
  ...Object.entries(SHAPES).flatMap(([group, set]) => Object.entries(set).map(([name, d]) => ({ id: 'f-' + slug(name), name, group, tiles: pile(d) }))),
].map(l => ({ ...l, level: LEVEL[l.id] }));
export const GROUPS = ['Classiques', ...Object.keys(SHAPES)];

/** Tuiles d'un plateau ; la tortue se dresse en hauteur sur un écran de téléphone. */
export function positions(id, tall = false) {
  const l = LAYOUTS.find(l => l.id === id);
  return l.tiles.map(t => (l.turns && tall ? { x: t.y, y: t.x, z: t.z } : { ...t }));
}

// ---------- Mise à l'échelle ----------
export const DEPTH = .14;   // épaisseur d'une tuile, en largeurs de tuile
/** Encombrement réel, en largeurs de tuile : chaque étage est décalé vers le haut et la gauche. */
function extent(ps, ratio) {
  const xs = ps.map(p => p.x / 2 - p.z * DEPTH), ys = ps.map(p => p.y / 2 * ratio - p.z * DEPTH);
  const left = Math.min(...xs), top = Math.min(...ys);
  return { left, top, w: Math.max(...xs) + 1 + DEPTH - left, h: Math.max(...ys) + ratio + DEPTH - top };
}
/** Plus grandes tuiles possibles dans W × H : { tw, ratio, left, top, w, h }. */
export function fit(ps, W, H) {
  let best = null;
  for (let ratio = 1.3; ratio > 1.11; ratio -= .02) {
    const e = extent(ps, ratio), tw = Math.min(W / e.w, H / e.h, 76);
    if (!best || tw > best.tw + .01) best = { tw, ratio, ...e };
  }
  return best;
}
