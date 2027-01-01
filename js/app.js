import { DEPTH, GROUPS, LAYOUTS, LEVELS, fit, positions } from './layouts.js';
import { dealUnlike, isFree, key, moves, remix } from './engine.js';
import { faceName, faceSvg } from './faces.js';

const $ = id => document.getElementById(id);
const HINT_COST = 15, MIX_COST = 30;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Sauvegarde sur l'appareil ----------
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('mj-' + k)) ?? d; } catch { return d; } };
const store = (k, v) => { try { v == null ? localStorage.removeItem('mj-' + k) : localStorage.setItem('mj-' + k, JSON.stringify(v)); } catch { /* stockage indisponible : on joue quand même */ } };

let best = load('best', {});
const last = load('last', {});   // dernière donne de chaque plateau, pour ne pas la resservir
const options = { dim: true, sound: true, ...load('options', {}) };
/** Partie en cours : { layout, tall, tiles, time, history } */
let game = load('game', null);
if (game && !(LAYOUTS.some(l => l.id === game.layout) && Array.isArray(game.tiles) && Array.isArray(game.history))) game = null;
let picked = null, playing = false;

const layoutOf = id => LAYOUTS.find(l => l.id === id);
const fmt = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(s % 60).padStart(2, '0'); };
const remaining = () => game.tiles.filter(t => !t.gone).length;
const save = () => store('game', game);

// ---------- Bruit des tuiles ----------
let audio;
function clack(times = 1) {
  if (!options.sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume?.();
    for (let i = 0; i < times; i++) {
      const t = audio.currentTime + i * .07, len = Math.floor(audio.sampleRate * .045);
      const buf = audio.createBuffer(1, len, audio.sampleRate), d = buf.getChannelData(0);
      for (let j = 0; j < len; j++) d[j] = (Math.random() * 2 - 1) * (1 - j / len) ** 6;
      const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2300 + i * 500; f.Q.value = 2.5; g.gain.value = .7;
      src.connect(f).connect(g).connect(audio.destination); src.start(t);
    }
  } catch { /* pas de son ici */ }
}

// ---------- Accueil ----------
function preview(id) {
  const ts = positions(id, true).sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  const w = Math.max(...ts.map(t => t.x)) + 2, h = (Math.max(...ts.map(t => t.y)) + 2) * 1.2;
  const shade = ['#cdbb8d', '#ddcfa6', '#ebe0be', '#f5eed6', '#fffdf5'];
  const box = (t, d) => `M${(t.x - t.z * .28 + d).toFixed(2)} ${(t.y * 1.2 - t.z * .28 + d).toFixed(2)}h1.86v2.26h-1.86z`;
  return `<svg viewBox="-1 -1.5 ${w + 2} ${h + 2.5}" aria-hidden="true">${[...new Set(ts.map(t => t.z))].map(z => {
    const l = ts.filter(t => t.z === z);
    return `<path fill="#0c5239" d="${l.map(t => box(t, .28)).join('')}"/><path fill="${shade[Math.min(z, 4)]}" stroke="#a08c5c" stroke-width=".12" d="${l.map(t => box(t, 0)).join('')}"/>`;
  }).join('')}</svg>`;
}
const still = f => `<span class="tile">${faceSvg(f)}</span>`;

function showHome() {
  playing = false; picked = null;
  if (game) save();
  $('game').hidden = true; $('home').hidden = false;
  $('resume').hidden = !game;
  if (game) $('resume').textContent = `Reprendre ${layoutOf(game.layout).name}, ${remaining()} tuiles, ${fmt(game.time)}`;
  const done = LAYOUTS.filter(l => best[l.id]).length;
  $('done').textContent = done ? `${done} table${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''} sur ${LAYOUTS.length}` : `${LAYOUTS.length} tables à terminer`;
  showGroup();
}

let group = load('group', GROUPS[0]);
if (!GROUPS.includes(group)) group = GROUPS[0];
function showGroup() {
  $('groups').innerHTML = GROUPS.map(g => `<button aria-pressed="${g === group}">${g}</button>`).join('');
  const all = LAYOUTS.filter(l => l.group === group), letters = group.startsWith('Lettres');
  const card = l => `<button data-id="${l.id}"${best[l.id] ? ' class="won"' : ''}>${preview(l.id)}<div><b>${l.name}</b><span>${letters ? l.level : `${l.tiles.length} tuiles`}</span><span>${best[l.id] ? `Record ${fmt(best[l.id])}` : ''}</span></div></button>`;
  // Lettres et chiffres dans l'ordre ; le reste par niveau, du plus petit au plus grand
  $('boards').innerHTML = letters ? all.map(card).join('') : LEVELS.map(v => [v, all.filter(l => l.level === v)]).filter(([, l]) => l.length)
    .map(([v, l]) => `<h3>${v}</h3>` + l.sort((a, b) => a.tiles.length - b.tiles.length).map(card).join('')).join('');
}

function start(id) {
  const tall = innerHeight > innerWidth;
  const tiles = dealUnlike(positions(id, tall), last[id]);
  last[id] = tiles.map(({ x, y, z, face }) => ({ x, y, z, face })); store('last', last);
  game = { layout: id, tall, tiles, time: 0, history: [] };
  save(); showGame();
}

function showGame() {
  $('home').hidden = true; $('game').hidden = false;
  playing = true; picked = null;
  scrollTo(0, 0);
  $('toast').classList.remove('show');
  draw(); tick();
  checkEnd();
}

// ---------- Plateau ----------
const nodes = new Map();
let size = { tw: 40, th: 48, d: 5, left: 0, top: 0 };

function measure() {
  // Toujours d'après le plateau complet, pour que les tuiles ne changent pas de taille en cours de partie
  const box = fit(positions(game.layout, game.tall), $('table').clientWidth - 12, $('table').clientHeight - 12);
  const { tw, ratio } = box;
  size = { tw, th: tw * ratio, d: tw * DEPTH, left: box.left * tw, top: box.top * tw };
  $('board').style.cssText = `--tw:${tw}px;--th:${size.th}px;width:${box.w * tw}px;height:${box.h * tw}px`;
}
function place(el, t) {
  el.style.left = `${t.x / 2 * size.tw - t.z * size.d - size.left}px`;
  el.style.top = `${t.y / 2 * size.th - t.z * size.d - size.top}px`;
  el.style.zIndex = t.z * 10000 + t.y * 100 + t.x;
}

function draw() {
  measure();
  nodes.clear();
  $('board').replaceChildren(...game.tiles.filter(t => !t.gone).sort((a, b) => a.y - b.y || a.x - b.x || a.z - b.z).map(t => {
    const el = document.createElement('button');
    el.className = 'tile'; el.dataset.id = t.id; el.innerHTML = faceSvg(t.face);
    place(el, t); nodes.set(t.id, el);
    return el;
  }));
  refresh();
}

function refresh() {
  $('board').classList.toggle('dim', options.dim);
  for (const t of game.tiles) {
    const el = nodes.get(t.id);
    if (!el || t.gone) continue;
    const free = isFree(t, game.tiles);
    el.classList.toggle('stuck', !free);
    el.classList.toggle('on', picked === t.id);
    el.classList.remove('tip');
    el.setAttribute('aria-label', faceName(t.face) + (free ? '' : ', bloquée'));
    el.setAttribute('aria-pressed', picked === t.id);
  }
  const n = remaining();
  $('left').textContent = `${n} tuile${n > 1 ? 's' : ''}`;
  $('undo').disabled = !game.history.length;
}

function tick() { if (game) $('clock').textContent = fmt(game.time); }

let toastTimer;
function toast(msg) {
  $('toast').textContent = msg; $('toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 1800);
}

/** Les deux tuiles se rejoignent, puis disparaissent. */
function fly(a, b) {
  const ea = nodes.get(a.id), eb = nodes.get(b.id);
  nodes.delete(a.id); nodes.delete(b.id);
  if (calm.matches) { ea.remove(); eb.remove(); return; }
  const ax = parseFloat(ea.style.left), ay = parseFloat(ea.style.top), bx = parseFloat(eb.style.left), by = parseFloat(eb.style.top);
  const mx = (ax + bx) / 2, my = (ay + by) / 2, [l, r] = ax <= bx ? [ea, eb] : [eb, ea];
  for (const [el, side] of [[l, -.5], [r, .5]]) {
    const x = mx + side * size.tw - parseFloat(el.style.left), y = my - parseFloat(el.style.top);
    el.style.zIndex = 99999; el.style.pointerEvents = 'none'; el.inert = true;
    el.animate([{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(1.12)`, offset: .65 }, { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0 }],
      { duration: 380, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => el.remove(), 380);
  }
}

function tap(id) {
  const t = game.tiles.find(t => t.id === id);
  if (!t || t.gone) return;
  if (!isFree(t, game.tiles)) {
    if (!calm.matches) nodes.get(id).animate([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 160 });
    return;
  }
  if (picked === id) { picked = null; return refresh(); }
  const p = picked == null ? null : game.tiles.find(t => t.id === picked);
  if (!p || key(p.face) !== key(t.face)) { picked = id; clack(); return refresh(); }
  picked = null;
  p.gone = t.gone = true;
  game.history.push({ pair: [p.id, t.id] });
  clack(2); fly(p, t); refresh(); save(); checkEnd();
}

function undo() {
  const h = game.history.pop();
  if (!h) return;
  picked = null;
  if (h.pair) for (const t of game.tiles) { if (h.pair.includes(t.id)) t.gone = false; }
  else game.tiles = h.before;
  clack(); draw(); save();
}

function mix() {
  picked = null;
  game.history.push({ before: game.tiles.map(t => ({ ...t })) });
  game.tiles = remix(game.tiles, positions(game.layout, game.tall));
  game.time += MIX_COST;
  clack(4); draw(); tick(); save();
  toast('Tuiles mélangées, +30 s');
}

function hint() {
  const ms = moves(game.tiles);
  if (!ms.length) return checkEnd();
  picked = null; refresh();
  // La paire la plus haute d'abord : elle débloque en général le plus de tuiles
  const [a, b] = ms.sort((m, n) => n[0].z + n[1].z - m[0].z - m[1].z)[0];
  for (const t of [a, b]) nodes.get(t.id).classList.add('tip');
  game.time += HINT_COST; tick(); save();
  toast(`${key(a.face) === 'f' ? 'Deux fleurs' : key(a.face) === 's' ? 'Deux saisons' : faceName(a.face)}, +15 s`);
}

function ask(title, text, buttons) {
  $('ask-title').textContent = title; $('ask-text').textContent = text;
  $('ask-buttons').replaceChildren(...buttons.map(([label, run], i) => {
    const b = document.createElement('button');
    b.className = i ? 'plain' : 'main'; b.textContent = label;
    b.onclick = () => { $('ask').close(); run(); };
    return b;
  }));
  $('ask').showModal();
}

/** Chrono arrêté (une fenêtre est ouverte) et tuiles cachées jusqu'à la reprise. */
function pause() {
  if (!playing || !game || $('ask').open) return;
  save();
  $('board').classList.add('paused');
  ask('Partie en pause', `${layoutOf(game.layout).name}, ${remaining()} tuiles restantes, ${fmt(game.time)} au chrono.`,
    [['Reprendre', () => {}], ['Nouvelle partie, autres tuiles', () => start(game.layout)], ['Revenir aux plateaux', showHome]]);
}

function checkEnd() {
  if (!remaining()) {
    const id = game.layout, time = Math.floor(game.time), old = best[id], record = !old || time < old;
    if (record) { best[id] = time; store('best', best); }
    game = null; playing = false; store('game', null);
    setTimeout(() => ask('Plateau vidé !', record ? `${layoutOf(id).name} en ${fmt(time)}, c’est ton nouveau record.` : `${layoutOf(id).name} en ${fmt(time)}. Ton record reste ${fmt(old)}.`,
      [['Rejouer ce plateau', () => start(id)], ['Choisir un autre plateau', showHome]]), calm.matches ? 0 : 450);
  } else if (!moves(game.tiles).length) {
    const list = [['Mélanger (+30 s)', mix]];
    if (game.history.length) list.push(['Annuler le dernier coup', undo]);
    list.push(['Revenir aux plateaux', showHome]);
    ask('Plus aucune paire libre', `Il reste ${remaining()} tuiles. Mélange-les, ou reviens en arrière.`, list);
  }
}

// ---------- Commandes ----------
$('board').addEventListener('click', e => { const el = e.target.closest('.tile'); if (el && playing) tap(+el.dataset.id); });
function choose(id) {
  if (game?.history.length) ask('Commencer une nouvelle partie ?', `Ta partie en cours (${layoutOf(game.layout).name}, ${remaining()} tuiles) sera perdue.`, [['Nouvelle partie', () => start(id)], ['Reprendre ma partie', showGame]]);
  else start(id);
}
$('boards').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b.dataset.id); });
$('groups').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) { group = b.textContent; store('group', group); showGroup(); }
});
// Une table au hasard, parmi celles jamais terminées tant qu'il en reste
$('surprise').onclick = () => {
  const fresh = LAYOUTS.filter(l => !best[l.id] && l.id !== game?.layout), list = fresh.length ? fresh : LAYOUTS;
  choose(list[Math.floor(Math.random() * list.length)].id);
};
$('resume').onclick = showGame;
$('back').onclick = showHome;
$('hint').onclick = () => playing && hint();
$('pause').onclick = pause;
$('ask').addEventListener('close', () => $('board').classList.remove('paused'));
$('undo').onclick = () => playing && undo();
$('mix').onclick = () => playing && mix();
$('open-help').onclick = () => $('help').showModal();
$('open-options').onclick = () => $('options').showModal();
for (const k of ['dim', 'sound']) {
  $('opt-' + k).checked = options[k];
  $('opt-' + k).onchange = e => { options[k] = e.target.checked; store('options', options); };
}
// Le choix en fin de partie est obligatoire : la touche Échap ne ferme pas la fenêtre
$('ask').addEventListener('cancel', e => e.preventDefault());

// Le chrono s'arrête quand une fenêtre est ouverte ; quitter l'appli met la partie en pause
setInterval(() => { if (playing && !document.hidden && !$('ask').open) { game.time++; tick(); if (game.time % 5 === 0) save(); } }, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden && game) { save(); pause(); } });
new ResizeObserver(() => {
  if (!playing) return;
  measure();
  for (const t of game.tiles) if (nodes.has(t.id)) place(nodes.get(t.id), t);
}).observe($('table'));

$('help-pairs').innerHTML = [
  ['c5', 'c5', 'Deux tuiles identiques vont ensemble.'],
  ['f1', 'f3', 'Fleurs, fond rose : elles vont toutes ensemble.'],
  ['s2', 's4', 'Saisons, fond bleu : elles vont toutes ensemble.'],
].map(([a, b, txt]) => `<div>${still(a)}${still(b)}<span>${txt}</span></div>`).join('');
showHome();

$('petals').innerHTML = [[8, 17, 2], [27, 23, 11], [48, 19, 6], [66, 25, 16], [83, 18, 9], [96, 21, 1]]
  .map(([x, d, w]) => `<i style="left:${x}%;animation-duration:${d}s;animation-delay:-${w}s"></i>`).join('');

// ---------- Partager et installer ----------
$('share').onclick = async () => {
  const url = location.origin + location.pathname.replace(/index\.html$/, '');
  try {
    if (navigator.share) return await navigator.share({ title: 'Mah-jong solitaire', text: 'Un mah-jong gratuit, sans pub, qui marche sans connexion :', url });
    await navigator.clipboard.writeText(url);
    $('share').textContent = 'Lien copié';
    setTimeout(() => { $('share').textContent = 'Partager le jeu'; }, 2000);
  } catch (e) {
    if (e.name !== 'AbortError') ask('Partager le jeu', `Envoie cette adresse : ${url}`, [['Fermer', () => {}]]);
  }
};
let prompt = null;   // Android et ordinateur : installation proposée par le navigateur
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
addEventListener('appinstalled', () => { $('open-install').hidden = true; });
$('open-install').hidden = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
$('open-install').onclick = () => { if (prompt) { prompt.prompt(); prompt = null; } else $('install').showModal(); };

// ---------- Hors connexion et mises à jour ----------
// Une nouvelle version se télécharge en arrière-plan puis attend ; un bandeau sur l'accueil
// propose de l'appliquer tout de suite (sinon elle s'applique au prochain lancement).
async function setupUpdates() {
  const sw = navigator.serviceWorker;
  sw.ready.then(() => { $('offline').hidden = false; });
  let asked = false;   // ne recharger qu'après un toucher sur le bandeau, pas à la première installation
  sw.addEventListener('controllerchange', () => { if (asked) { asked = false; location.reload(); } });
  try {
    const reg = await sw.register('sw.js');
    const offer = () => { if (reg.waiting && sw.controller) $('update').hidden = false; };
    $('update').onclick = () => { if (!reg.waiting) return; $('update').disabled = asked = true; if (game) save(); reg.waiting.postMessage('SKIP'); };
    offer();
    reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') offer(); }); });
    // Une appli installée reste souvent ouverte en arrière-plan : on vérifie au retour
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch { /* hors connexion ou non pris en charge */ }
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) setupUpdates();
