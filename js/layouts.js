// Plateaux. Les coordonnées sont en demi-tuiles : une tuile occupe 2 × 2.
// level : mesuré avec tools/difficulty.mjs (parties gagnées en jouant au hasard : 84 % et plus = Facile, autour de 78 % = Moyen, moins de 65 % = Difficile).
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
export const LAYOUTS = [
  {
    id: 'jardin', name: 'Jardin', level: 'Moyen',
    tiles: blocks([
      [0, 0, 6, 2, 0], [0, 2, 2, 3, 0], [4, 2, 2, 3, 0], [0, 5, 6, 2, 0],
      [0, 0, 2, 2, 1], [4, 0, 2, 2, 1], [0, 5, 2, 2, 1], [4, 5, 2, 2, 1],
      [.5, .5, 1, 1, 2], [4.5, .5, 1, 1, 2], [.5, 5.5, 1, 1, 2], [4.5, 5.5, 1, 1, 2],
    ]),
  },
  {
    id: 'pagode', name: 'Pagode', level: 'Facile',
    tiles: blocks([
      ...rows(3, 0, [[0, 2], [1, 4], [2, 2], [3, 4], [4, 6], [5, 4], [6, 6], [7, 6]]),
      ...rows(3, 1, [[1, 2], [3, 2], [4, 4], [5, 2], [6, 4], [7, 4]]),
      ...rows(3, 2, [[4, 2], [5, 2], [6, 2], [7, 2]]),
    ]),
  },
  {
    id: 'papillon', name: 'Papillon', level: 'Difficile',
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
    id: 'torii', name: 'Torii', level: 'Moyen',
    tiles: blocks([
      ...plan(0, ['#######', '#######', '.#...#.', '.#####.', '.#...#.', '.#...#.', '.#...#.', '##...##']),
      ...plan(1, ['.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#...#.'], 0, 2),
      ...plan(1, ['#######'], 0, .5), ...plan(2, ['.#####.'], 0, .5), ...plan(3, ['..###..'], 0, .5),
    ]),
  },
  {
    id: 'coeur', name: 'Cœur', level: 'Facile',
    tiles: blocks([
      ...plan(0, ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...']),
      ...plan(1, ['.......', '.##.##.', '.#####.', '.#####.', '..###..', '...#...']),
      ...plan(2, ['.......', '.......', '..#.#..', '..###..', '...#...']),
    ]),
  },
  {
    id: 'lune', name: 'Lune', level: 'Facile',
    tiles: blocks([
      ...plan(0, ['..####', '.####.', '####..', '###...', '###...', '###...', '####..', '.####.', '..####']),
      ...plan(1, ['..##..', '.###..', '.##...', '##....', '##....', '##....', '.##...', '.###..', '..##..']),
      ...plan(2, ['......', '......', '.#....', '.#....', '.#....', '.#....', '.#....']),
      [4.5, 4, 1, 1, 0], [4.5, 4, 1, 1, 1],
    ]),
  },
  {
    id: 'lanterne', name: 'Lanterne', level: 'Moyen',
    tiles: blocks([
      ...rows(3, 0, [[0, 2], [1, 4], [2, 6], [3, 6], [4, 6], [5, 6], [6, 4], [7, 2], [8, 1], [9, 1]]),
      ...rows(3, 1, [[1, 2], [2, 4], [3, 4], [4, 4], [5, 4], [6, 2]]),
      ...rows(3, 2, [[2, 2], [3, 2], [4, 2], [5, 2]]),
      ...rows(3, 3, [[3, 2], [4, 2]]),
    ]),
  },
  {
    id: 'poisson', name: 'Poisson', level: 'Moyen',
    tiles: blocks([
      ...plan(0, ['#...##..', '##.####.', '########', '.#######', '########', '##.####.', '#...##..']),
      ...plan(1, ['........', '#...##..', '.#.####.', '..#####.', '.#.####.', '#...##..']),
      ...plan(2, ['........', '........', '....##..', '...###..', '....##..']),
      [4, 3, 1, 1, 3],
    ]),
  },
  {
    id: 'dragon', name: 'Dragon', level: 'Moyen',
    tiles: blocks([
      ...plan(0, ['.#####.', '#######', '##.....', '######.', '.######', '.....##', '#######', '######.', '#......']),
      ...plan(1, ['.......', '.#####.', '#......', '.####..', '..####.', '......#', '.#####.', '#......']),
      ...plan(2, ['..###..'], 0, 1), ...plan(2, ['..###..'], 0, 3.5), ...plan(2, ['..###..'], 0, 6),
    ]),
  },
  {
    id: 'pyramide', name: 'Pyramide', level: 'Moyen',
    tiles: blocks([[0, 0, 7, 7, 0], [1, 1, 5, 5, 1], [2, 2, 3, 3, 2], [3, 3, 1, 1, 3]]),
  },
  {
    id: 'forteresse', name: 'Forteresse', level: 'Difficile',
    tiles: blocks([
      ...plan(0, ['###.###', '#######', '#######', '.#####.', '.#####.', '.#####.', '#######', '###.###', '###.###']),
      ...mirror(7, [[.5, .5, 2, 2, 1], [.5, 6.5, 2, 2, 1], [1, 1, 1, 1, 2], [1, 7, 1, 1, 2]]),
      [2, 3, 3, 3, 1], [2.5, 3.5, 2, 2, 2], [3, 4, 1, 1, 3],
    ]),
  },
  {
    id: 'tortue', name: 'Tortue', level: 'Difficile', turns: true,
    tiles: blocks([
      ...rows(7, 0, [[0, 12], [1, 8], [2, 10], [3, 12], [4, 12], [5, 10], [6, 8], [7, 12]]),
      [0, 3.5, 1, 1, 0], [13, 3.5, 2, 1, 0],
      [4, 1, 6, 6, 1], [5, 2, 4, 4, 2], [6, 3, 2, 2, 3], [6.5, 3.5, 1, 1, 4],
    ]),
  },
];

/** Tuiles d'un plateau ; la tortue se dresse en hauteur sur un écran de téléphone. */
export function positions(id, tall = false) {
  const l = LAYOUTS.find(l => l.id === id);
  return l.tiles.map(t => (l.turns && tall ? { x: t.y, y: t.x, z: t.z } : { ...t }));
}
