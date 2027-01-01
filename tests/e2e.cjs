// Parcours complet dans un navigateur. Usage : node tests/e2e.cjs [dossier de captures]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), shots = process.argv[2];
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webp: 'image/webp', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };
let version = '';   // simule la publication d'une nouvelle version
const server = http.createServer((q, r) => {
  const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': mime[path.extname(f).slice(1)] || 'text/plain' }).end(f.endsWith('sw.js') ? fs.readFileSync(f, 'utf8').replace(/(mahjong-v\d+)/, '$1' + version) : fs.readFileSync(f));
});
const views = { telephone: [390, 844], petit: [360, 640], paysage: [844, 390], ordinateur: [1280, 800] };
async function run(browser, url, name) {
  const [width, height] = views[name], errors = [];
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 900 }), p = await ctx.newPage();
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  const shot = n => shots && p.screenshot({ path: `${shots}/${name}-${n}.png` });
  await p.goto(url); await p.evaluate(() => document.fonts.ready); await shot('accueil'); if (shots) await p.screenshot({ path: `${shots}/${name}-long.png`, fullPage: true });
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'débordement');
  await p.click('#open-help'); await shot('regles'); await p.click('#help .main');
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('mj-game')));
  for (const [group, id] of [['Classiques', 'tortue'], ['Classiques', 'montagne'], ['Classiques', 'palais'], ['Animaux', 'f-pieuvre'], ['Animaux', 'f-dinosaure'], ['Nature', 'f-cerises'],
    ['Objets', 'f-avion'], ['Objets', 'f-guitare'], ['Symboles', 'f-crane'], ['Symboles', 'f-yinyang'], ['Lettres et chiffres', 'f-m'], ['Lettres et chiffres', 'f-7'], ['Classiques', 'jardin']]) {
    await p.click(`#groups >> text="${group}"`); if (shots && id.startsWith('f-')) await p.screenshot({ path: `${shots}/${name}-g-${group.slice(0, 4)}.png`, fullPage: true });
    await p.click(`[data-id=${id}]`);
    if (await p.locator('#ask').evaluate(d => d.open)) await p.click('#ask .main');
    await shot(id);
    const g = await p.evaluate(() => {
      const t = document.querySelector('#table').getBoundingClientRect(), r = [...document.querySelectorAll('#board .tile')].map(e => e.getBoundingClientRect());
      return { ok: r.every(b => b.left >= t.left && b.right <= t.right && b.top >= t.top && b.bottom <= t.bottom), w: r[0].width, n: r.length };
    });
    assert.ok(g.ok, `${id} dépasse de l'écran`);
    console.log(name, id, `${g.n} tuiles de ${g.w.toFixed(0)} px`);
    if (id !== 'jardin') { await p.click('#hint'); await p.locator('.tip').first().click({ force: true }); await p.locator('.tip').count(); await p.click('#back'); }
  }
  // Une paire, puis annuler, puis rechargement
  const n0 = (await saved()).tiles.filter(t => !t.gone).length;
  const pair = async () => {
    const ids = await p.evaluate(async () => {
      const e = await import('./js/engine.js'); return e.moves(JSON.parse(localStorage.getItem('mj-game')).tiles).map(m => m.map(t => t.id))[0];
    });
    if (!ids) return false;
    for (const id of ids) await p.locator(`.tile[data-id="${id}"]:not([inert])`).click();
    return true;
  };
  await pair(); assert.equal((await saved()).tiles.filter(t => !t.gone).length, n0 - 2);
  await p.click('#undo'); assert.equal((await saved()).tiles.filter(t => !t.gone).length, n0);
  await p.click('#mix'); assert.equal((await saved()).time >= 30, true); await p.click('#undo');
  await pair(); await p.waitForTimeout(450); await p.reload();
  await p.click('#resume'); assert.equal(await p.locator('#board .tile').count(), n0 - 2);
  // Jusqu'à la victoire, en mélangeant si besoin
  let stuck = false;
  for (let i = 0; i < 200 && await saved(); i++) if (!await pair()) { if (!stuck) await shot('bloque'); stuck = true; await p.click('#ask .main'); }
  await p.locator('#ask[open]').waitFor(); await shot('gagne');
  assert.match(await p.textContent('#ask-title'), /vidé/);
  await p.click('#ask .plain'); assert.match(await p.textContent('[data-id=jardin]'), /Record/);
  // Pause : chrono arrêté, tuiles cachées, automatique en quittant l'appli
  await p.click('[data-id=pagode]'); await p.click('#hint'); await p.click('#pause'); await shot('pause');
  const t0 = await p.textContent('#clock');
  assert.equal(await p.locator('.tile svg').evaluateAll(l => l.filter(e => e.closest('#board') && getComputedStyle(e).visibility !== 'hidden').length), 0);
  await p.keyboard.press('Escape'); await p.waitForTimeout(2300);
  assert.equal(await p.textContent('#clock'), t0, 'chrono arrêté');
  await p.click('#ask .main'); await p.locator('.paused').waitFor({ state: 'detached', timeout: 1000 });
  await p.waitForTimeout(1300); assert.notEqual(await p.textContent('#clock'), t0, 'chrono reparti');
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; });
  assert.equal(await p.locator('.paused').count(), 1, 'pause automatique');
  const before = (await saved()).tiles;
  await p.click('#ask .plain >> nth=0'); await p.locator('.paused').waitFor({ state: 'detached', timeout: 1000 });
  const after = await saved(), at = new Map(before.map(t => [`${t.x},${t.y},${t.z}`, t.face]));
  assert.ok(after.time < 3 && after.tiles.filter(t => at.get(`${t.x},${t.y},${t.z}`) === t.face).length < 4, 'nouvelle donne');
  await p.click('#back'); assert.ok(await p.isVisible('#resume'));
  // Table au hasard, et la collection choisie est retenue
  await p.click('#groups >> text="Nature"'); await p.reload(); assert.ok(await p.isVisible('[data-id=f-fleur]')); await p.click('#groups >> text="Classiques"');
  await p.click('#surprise'); if (await p.locator('#ask').evaluate(d => d.open)) await p.click('#ask .main');
  assert.ok(await p.locator('#board .tile').count() >= 48); await p.click('#back');
  await p.click('[data-id=pagode]'); await p.click('#back');
  // Partage et installation
  await p.evaluate(() => { navigator.share = async d => { window.shared = d; }; }); await p.click('#share');
  assert.equal(await p.evaluate(() => window.shared.url), url);
  await p.click('#open-install'); await shot('installer');
  if (await p.locator('#install').evaluate(d => d.open)) await p.click('#install .main');
  // Hors connexion
  await p.locator('#offline').waitFor();
  await p.evaluate(() => navigator.serviceWorker.ready); await ctx.setOffline(true); await p.reload();
  assert.equal(await p.locator('#boards button').count(), 27);
  assert.ok(await p.evaluate(() => document.querySelector('h1 img').decode().then(() => true)));
  await p.click('#resume'); assert.equal(await p.locator('#board .tile').count(), 60);
  assert.deepEqual(errors, []);
  await ctx.close();
}
async function update(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), bar = p.locator('#update');
  const caches = () => p.evaluate(async () => (await window.caches.keys()).join());
  await p.goto(url); await p.locator('#offline').waitFor(); await p.reload(); await p.waitForTimeout(400);
  assert.equal(await bar.isVisible(), false, 'pas de bandeau sans nouveauté');
  await p.click('[data-id=pagode]'); await p.click('#hint'); await p.click('#back');
  version = 'b';
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));   // retour dans l'appli
  await bar.waitFor(); if (shots) await p.screenshot({ path: `${shots}/maj.png` });
  await p.click('#resume'); assert.equal(await bar.isVisible(), false, 'jamais par-dessus le plateau'); await p.click('#back');
  await p.reload(); await bar.waitFor();   // toujours proposé tant qu'on ne l'a pas touché
  await Promise.all([p.waitForEvent('load'), bar.click()]);
  await p.locator('#resume').waitFor(); assert.equal(await bar.isVisible(), false);
  assert.match(await caches(), /^mahjong-v\d+b$/);
  await p.evaluate(async () => { for (const k of await window.caches.keys()) await window.caches.delete(k); });
  await p.reload(); await p.waitForTimeout(400); await ctx.setOffline(true); await p.reload();
  assert.equal(await p.locator('#boards button').count(), 27, 'cache reconstitué');
  await ctx.close();
}
server.listen(0, async () => {
  const url = `http://localhost:${server.address().port}/`, b = await chromium.launch();
  const r = await Promise.allSettled(Object.keys(views).map(v => run(b, url, v)));
  r.forEach((x, i) => console.log(Object.keys(views)[i], x.status === 'fulfilled' ? 'OK' : x.reason.stack));
  const maj = await update(b, url).then(() => 'OK', e => e.stack);
  console.log('mise à jour', maj);
  await b.close(); server.close(); process.exit(r.every(x => x.status === 'fulfilled') && maj === 'OK' ? 0 : 1);
});
