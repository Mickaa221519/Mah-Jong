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

export const LAYOUTS = [
  {
    id: 'jardin', name: 'Jardin', note: 'Rapide',
    tiles: blocks([
      [0, 0, 6, 2, 0], [0, 2, 2, 3, 0], [4, 2, 2, 3, 0], [0, 5, 6, 2, 0],
      [0, 0, 2, 2, 1], [4, 0, 2, 2, 1], [0, 5, 2, 2, 1], [4, 5, 2, 2, 1],
      [.5, .5, 1, 1, 2], [4.5, .5, 1, 1, 2], [.5, 5.5, 1, 1, 2], [4.5, 5.5, 1, 1, 2],
    ]),
  },
  {
    id: 'pagode', name: 'Pagode', note: 'Tranquille',
    tiles: blocks([
      ...rows(3, 0, [[0, 2], [1, 4], [2, 2], [3, 4], [4, 6], [5, 4], [6, 6], [7, 6]]),
      ...rows(3, 1, [[1, 2], [3, 2], [4, 4], [5, 2], [6, 4], [7, 4]]),
      ...rows(3, 2, [[4, 2], [5, 2], [6, 2], [7, 2]]),
    ]),
  },
  {
    id: 'papillon', name: 'Papillon', note: 'Corsé',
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
    id: 'tortue', name: 'Tortue', note: 'Le grand classique', turns: true,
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
