// Mesure la difficulté de chaque table : part de parties gagnées en jouant au hasard, sans aide.
// 82 % et plus = Facile, 70 à 81 % = Moyen, moins de 70 % = Difficile.
// Usage : node tools/difficulty.mjs [parties] : réécrit js/levels.js (à relancer quand on ajoute une table)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { LAYOUTS, positions } from '../js/layouts.js';
import { deal, moves } from '../js/engine.js';

function play(pos) {
  const ts = deal(pos);
  for (;;) {
    const ms = moves(ts);
    if (!ms.length) return ts.every(t => t.gone);
    const m = ms[Math.floor(Math.random() * ms.length)];
    m[0].gone = m[1].gone = true;
  }
}
if (isMainThread) {
  const n = +process.argv[2] || 250, todo = [...LAYOUTS.keys()], rate = {};
  await Promise.all(Array.from({ length: availableParallelism() }, () => new Promise(done => {
    const w = new Worker(new URL(import.meta.url), { workerData: n });
    const next = () => (todo.length ? w.postMessage(todo.pop()) : (w.terminate(), done()));
    w.on('message', ([i, r]) => { rate[LAYOUTS[i].id] = r; next(); }); next();
  })));
  const level = r => (r >= 82 ? 'Facile' : r >= 70 ? 'Moyen' : 'Difficile');
  writeFileSync(new URL('../js/levels.js', import.meta.url), '// Généré par tools/difficulty.mjs ; en commentaire, la part de parties gagnées en jouant au hasard\nexport const LEVEL = {\n'
    + LAYOUTS.map(l => `  '${l.id}': '${level(rate[l.id])}', // ${rate[l.id]} %\n`).join('') + '};\n');
} else parentPort.on('message', i => {
  const pos = positions(LAYOUTS[i].id, true); let won = 0;
  for (let k = 0; k < workerData; k++) won += play(pos);
  parentPort.postMessage([i, Math.round(won / workerData * 100)]);
});
