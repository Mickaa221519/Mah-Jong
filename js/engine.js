// Règles du mah-jong solitaire, sans affichage.

// Familles : c = caractères, r = cercles, b = bambous (1 à 9, quatre de chaque)
// v = vents, d = dragons (quatre de chaque) ; f = fleurs, s = saisons (une de chaque, toutes compatibles entre elles)
const FOURS = [
  ...['c', 'r', 'b'].flatMap(k => Array.from({ length: 9 }, (_, i) => k + (i + 1))),
  ...['v1', 'v2', 'v3', 'v4', 'd1', 'd2', 'd3'],
];
/** Deux tuiles vont ensemble si leur clé est la même. */
export const key = face => (face[0] === 'f' || face[0] === 's' ? face[0] : face);

export function shuffled(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Les 72 paires du jeu complet. */
export function allPairs(rnd = Math.random) {
  const group = k => { const g = shuffled([1, 2, 3, 4], rnd).map(n => k + n); return [[g[0], g[1]], [g[2], g[3]]]; };
  return [...FOURS.flatMap(f => [[f, f], [f, f]]), ...group('f'), ...group('s')];
}

/** Libre = rien dessus, et le côté gauche ou le côté droit dégagé. */
export function isFree(t, tiles) {
  let left = false, right = false;
  for (const o of tiles) {
    if (o === t || o.gone) continue;
    const dx = o.x - t.x, dy = Math.abs(o.y - t.y);
    if (dy >= 2) continue;
    if (o.z > t.z && Math.abs(dx) < 2) return false;
    if (o.z === t.z) { if (dx === -2) left = true; if (dx === 2) right = true; }
  }
  return !(left && right);
}

export const freeTiles = tiles => tiles.filter(t => !t.gone && isFree(t, tiles));

/** Toutes les paires jouables. */
export function moves(tiles) {
  const free = freeTiles(tiles), out = [];
  free.forEach((a, i) => { for (const b of free.slice(i + 1)) if (key(a.face) === key(b.face)) out.push([a, b]); });
  return out;
}

/** Ordre de démontage complet, deux par deux, ou null si aucun n'est trouvé. */
function peel(places, rnd, tries) {
  for (let n = 0; n < tries; n++) {
    const left = places.map(p => ({ x: p.x, y: p.y, z: p.z })), order = [];
    while (left.length) {
      const free = shuffled(freeTiles(left), rnd);
      if (free.length < 2) break;
      const two = free.slice(0, 2);
      order.push(two);
      for (const t of two) left.splice(left.indexOf(t), 1);
    }
    if (!left.length) return order;
  }
  return null;
}

/** Nouvelle partie : les paires sont posées dans un ordre de démontage, donc une solution existe toujours. */
export function deal(places, rnd = Math.random) {
  const order = peel(places, rnd, 500);
  if (!order) throw new Error('Plateau impossible');
  const pairs = shuffled(allPairs(rnd), rnd);
  const tiles = order.flatMap((two, i) => two.map((p, j) => ({ ...p, face: pairs[i][j], gone: false })));
  return shuffled(tiles, rnd).map((t, id) => ({ id, ...t }));
}

const spot = t => `${t.x},${t.y},${t.z}`;
/** Tuiles de même famille posées au même endroit dans deux donnes. */
export function likeness(a, b) {
  const at = new Map(b.map(t => [spot(t), key(t.face)]));
  return a.filter(t => at.get(spot(t)) === key(t.face)).length;
}
/** Donne vraiment différente de la précédente : la moins ressemblante de plusieurs tirages. */
export function dealUnlike(places, previous, rnd = Math.random) {
  let best = deal(places, rnd);
  if (!previous?.length) return best;
  let low = likeness(best, previous);
  for (let i = 0; i < 9 && low; i++) {
    const d = deal(places, rnd), n = likeness(d, previous);
    if (n < low) { low = n; best = d; }
  }
  return best;
}

/**
 * Remélange les tuiles restantes, avec au moins une solution garantie.
 * Si leurs places actuelles ne le permettent pas (deux tuiles empilées, par ex.),
 * elles sont reposées sur d'autres places du plateau d'origine.
 */
export function remix(tiles, places, rnd = Math.random) {
  const rest = tiles.filter(t => !t.gone);
  const groups = new Map();
  for (const t of shuffled(rest, rnd)) {
    const k = key(t.face);
    groups.set(k, [...(groups.get(k) || []), t]);
  }
  const pairs = [];
  for (const g of groups.values()) while (g.length) pairs.push([g.pop(), g.pop()]);
  const order = peel(rest, rnd, 60) || peel(places, rnd, 500).slice(-pairs.length);
  const at = new Map();
  shuffled(pairs, rnd).forEach((p, i) => p.forEach((t, j) => at.set(t.id, order[i][j])));
  return tiles.map(t => (at.has(t.id) ? { ...t, ...at.get(t.id) } : { ...t }));
}
