// Mesure la difficulté : part de parties gagnées sans aide par un joueur qui choisit au hasard,
// et par un joueur attentif (préfère les paires qui libèrent le plus de tuiles).
// Usage : node tools/difficulty.mjs [parties]
import { LAYOUTS, positions } from '../js/layouts.js';
import { deal, freeTiles, moves } from '../js/engine.js';
const N = +process.argv[2] || 300;
function play(id, careful) {
  const ts = deal(positions(id, true));
  for (;;) {
    const ms = moves(ts);
    if (!ms.length) return ts.every(t => t.gone);
    let best = ms[Math.floor(Math.random() * ms.length)], top = -1;
    if (careful) for (const m of ms) {
      m[0].gone = m[1].gone = true; const v = freeTiles(ts).length + Math.random(); m[0].gone = m[1].gone = false;
      if (v > top) { top = v; best = m; }
    }
    best[0].gone = best[1].gone = true;
  }
}
const rate = (id, c, n) => { let w = 0; for (let i = 0; i < n; i++) w += play(id, c); return Math.round(w / n * 100); };
for (const l of process.argv[3] ? LAYOUTS.filter(l => l.id === process.argv[3]) : LAYOUTS)
  console.log(l.name.padEnd(12), String(l.tiles.length).padStart(4), 'hasard', rate(l.id, false, N) + ' %', ' attentif', rate(l.id, true, Math.ceil(N / 3)) + ' %');
