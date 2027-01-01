import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, LAYOUTS, LEVELS, fit, positions } from '../js/layouts.js';
import { allPairs, deal, dealUnlike, likeness, freeTiles, isFree, key, moves, remix } from '../js/engine.js';

const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
const overlap = (a, b) => Math.max(0, 2 - Math.abs(a.x - b.x)) * Math.max(0, 2 - Math.abs(a.y - b.y));

/** Cherche vraiment une solution, avec les seules règles du jeu (parties au hasard, puis retours arrière). */
function solve(tiles, rnd, budget = 60000) {
  const ts = tiles.map(t => ({ ...t })), seen = new Set();
  let steps = 0;
  const go = () => {
    const rest = ts.filter(t => !t.gone);
    if (!rest.length) return true;
    if (++steps > budget) return null;
    const sig = rest.map(t => t.id).join();
    if (seen.has(sig)) return false;
    seen.add(sig);
    // Les quatre tuiles d'une même famille libres ensemble : à retirer sans réfléchir
    const ms = moves(ts), n = {};
    for (const [a] of ms) n[key(a.face)] = (n[key(a.face)] || 0) + 1;
    const total = {};
    for (const t of rest) total[key(t.face)] = (total[key(t.face)] || 0) + 1;
    const sure = ms.find(([a]) => n[key(a.face)] === total[key(a.face)] * (total[key(a.face)] - 1) / 2);
    for (const [a, b] of sure ? [sure] : ms) {
      a.gone = b.gone = true;
      const r = go();
      a.gone = b.gone = false;
      if (r !== false) return r;
    }
    return false;
  };
  return go();
}

test('le jeu complet compte 144 tuiles, quatre de chaque', () => {
  const faces = allPairs().flat(), n = {};
  assert.equal(faces.length, 144);
  for (const f of faces) n[key(f)] = (n[key(f)] || 0) + 1;
  assert.ok(Object.values(n).every(v => v === 4));
  assert.equal(new Set(faces).size, 42);
});

for (const l of LAYOUTS) for (const tall of l.turns ? [false, true] : [false]) {
  const name = l.name + (tall ? ' (en hauteur)' : ''), pos = positions(l.id, tall);
  test(`${name} : ${pos.length} tuiles, sans chevauchement, chacune bien posée`, () => {
    assert.equal(pos.length % 2, 0);
    assert.ok(pos.length <= 144);
    for (const a of pos) {
      for (const b of pos) if (a !== b && a.z === b.z) assert.equal(overlap(a, b), 0);
      if (a.z) assert.equal(pos.filter(b => b.z === a.z - 1).reduce((s, b) => s + overlap(a, b), 0), 4, JSON.stringify(a));
    }
  });
  test(`${name} : chaque donne et chaque mélange se démontent`, () => {
    for (let s = 1; s <= (l.group === 'Classiques' ? 40 : 8); s++) {
      const rnd = rng(s), tiles = deal(pos, rnd);
      assert.equal(new Set(tiles.map(t => t.id)).size, pos.length);
      const n = {};
      for (const t of tiles) n[key(t.face)] = (n[key(t.face)] || 0) + 1;
      assert.ok(Object.values(n).every(v => v % 2 === 0));
      // Partie jouée au hasard, en mélangeant à chaque blocage : doit toujours finir
      let ts = tiles, mixes = 0;
      while (ts.some(t => !t.gone)) {
        const ms = moves(ts);
        if (!ms.length) {
          const before = ts.filter(t => !t.gone).map(t => t.face).sort().join();
          ts = remix(ts, pos, rnd);
          assert.equal(ts.filter(t => !t.gone).map(t => t.face).sort().join(), before);
          assert.ok(moves(ts).length > 0, 'un mélange laisse toujours un coup');
          assert.ok(++mixes < 60);
          continue;
        }
        const [a, b] = ms[Math.floor(rnd() * ms.length)];
        a.gone = b.gone = true;
      }
    }
  });
}

test('un solveur indépendant trouve la solution des petits plateaux', () => {
  let found = 0;
  for (let s = 1; s <= 12; s++) {
    const r = solve(deal(positions('jardin'), rng(s)), rng(s));
    assert.notEqual(r, false, `donne ${s} insoluble`);
    if (r) found++;
  }
  assert.ok(found >= 8, `${found} résolues`);
});

test('une tuile est bloquée par le dessus ou par ses deux côtés', () => {
  const row = [{ x: 0, y: 0, z: 0 }, { x: 2, y: 1, z: 0 }, { x: 4, y: 0, z: 0 }];
  assert.deepEqual(row.map(t => isFree(t, row)), [true, false, true]);
  row[0].gone = true;
  assert.ok(isFree(row[1], row));
  const pile = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1 }];
  assert.deepEqual(freeTiles(pile), [pile[1]]);
});

test('deux tuiles empilées : le mélange les repose ailleurs', () => {
  const pos = positions('jardin');
  const tiles = [{ id: 0, x: 0, y: 0, z: 0, face: 'c1' }, { id: 1, x: 0, y: 0, z: 1, face: 'c1' }];
  assert.equal(moves(tiles).length, 0);
  assert.equal(moves(remix(tiles, pos, rng(3))).length, 1);
});

test('fleurs entre elles, saisons entre elles', () => {
  assert.equal(key('f1'), key('f4'));
  assert.notEqual(key('f1'), key('s1'));
  assert.notEqual(key('b1'), key('b2'));
});

for (const l of LAYOUTS) test(`${l.name} : rejouer donne d'autres tuiles`, () => {
  const pos = positions(l.id, true), rnd = rng(7);
  let prev = deal(pos, rnd);
  for (let i = 0; i < (l.group === 'Classiques' ? 15 : 4); i++) {
    const next = dealUnlike(pos, prev, rnd);
    assert.ok(likeness(next, prev) <= pos.length * .04, `${likeness(next, prev)} tuiles au même endroit`);
    prev = next;
  }
});

test('tables : au moins 150, rangées, avec un niveau et un nom unique', () => {
  assert.ok(LAYOUTS.length >= 150);
  assert.equal(new Set(LAYOUTS.map(l => l.id)).size, LAYOUTS.length);
  assert.equal(new Set(LAYOUTS.map(l => l.name)).size, LAYOUTS.length);
  for (const l of LAYOUTS) { assert.ok(GROUPS.includes(l.group)); assert.ok(LEVELS.includes(l.level), l.id); assert.ok(l.tiles.length >= 48, l.name); }
});

test('tables : toutes les silhouettes sont différentes', () => {
  const sets = LAYOUTS.map(l => new Set(l.tiles.map(t => `${t.x >> 1},${t.y >> 1}`)));
  const same = (a, b) => {
    let top = 0;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      let n = 0;
      for (const c of a) { const [x, y] = c.split(',').map(Number); if (b.has(`${x + i},${y + j}`)) n++; }
      top = Math.max(top, n / (a.size + b.size - n));
    }
    return top;
  };
  sets.forEach((a, i) => sets.slice(i + 1).forEach((b, k) => { const s = same(a, b); assert.ok(s < .87, `${LAYOUTS[i].name} / ${LAYOUTS[i + 1 + k].name} : ${s.toFixed(2)}`); }));
});

test('tables : tuiles assez grandes sur un téléphone', () => {
  for (const l of LAYOUTS) assert.ok(fit(positions(l.id, true), 378, 690).tw >= 38, l.name);
});
