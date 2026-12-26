// Dessin des tuiles, en SVG (cadre 60 × 72).
import { GLYPHS } from './glyphs.js';

const RED = '#c0261f', GREEN = '#14703f', BLUE = '#1f3f86', INK = '#23242b', PINK = '#d4467a', GOLD = '#d98e04';
const NUM = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WINDS = { 1: ['東', 'E', 'Vent d’est'], 2: ['南', 'S', 'Vent du sud'], 3: ['西', 'O', 'Vent d’ouest'], 4: ['北', 'N', 'Vent du nord'] };
const FLOWERS = ['', 'Prunier', 'Orchidée', 'Chrysanthème', 'Bambou en fleur'];
const SEASONS = ['', 'Printemps', 'Été', 'Automne', 'Hiver'];

const glyph = (ch, x, y, size, color) =>
  `<path d="${GLYPHS[ch]}" fill="${color}" stroke="${color}" stroke-width="2.5" transform="translate(${x} ${y}) scale(${size / 100})"/>`;
const corner = (txt, color) => `<text x="4" y="16" font-size="15" font-weight="900" fill="${color}">${txt}</text>`;
const ring = n => Array.from({ length: n }, (_, i) => (360 / n) * i);

const coin = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="#fbf6e6" stroke-width="${r * .2}"/><circle cx="${x}" cy="${y}" r="${r * .2}" fill="#fbf6e6"/>`;
const CIRCLES = {
  2: [[30, 19, 13, GREEN], [30, 53, 13, BLUE]],
  3: [[14, 15, 10.5, BLUE], [30, 36, 10.5, RED], [46, 57, 10.5, GREEN]],
  4: [[16, 19, 12, BLUE], [44, 19, 12, GREEN], [16, 53, 12, GREEN], [44, 53, 12, BLUE]],
  5: [[14, 15, 10.5, BLUE], [46, 15, 10.5, GREEN], [30, 36, 10.5, RED], [14, 57, 10.5, GREEN], [46, 57, 10.5, BLUE]],
  6: [[17, 13, 10, GREEN], [43, 13, 10, GREEN], [17, 37, 10, RED], [43, 37, 10, RED], [17, 60, 10, RED], [43, 60, 10, RED]],
  7: [[12, 10, 7.5, GREEN], [30, 17, 7.5, GREEN], [48, 24, 7.5, GREEN], [18, 43, 8.5, RED], [42, 43, 8.5, RED], [18, 62, 8.5, RED], [42, 62, 8.5, RED]],
  8: [10, 27.3, 44.6, 62].flatMap(y => [[18, y, 8, BLUE], [42, y, 8, BLUE]]),
  9: [[12, GREEN], [36, RED], [60, BLUE]].flatMap(([y, c]) => [11, 30, 49].map(x => [x, y, 8.6, c])),
};
const bigCoin = `<circle cx="30" cy="36" r="25" fill="${GREEN}"/><circle cx="30" cy="36" r="20.5" fill="#fbf6e6"/>`
  + ring(10).map(a => `<ellipse cx="30" cy="21.5" rx="3.4" ry="5.4" fill="${BLUE}" transform="rotate(${a} 30 36)"/>`).join('')
  + `<circle cx="30" cy="36" r="8" fill="${RED}"/><circle cx="30" cy="36" r="3" fill="#fbf6e6"/>`;

const stick = (x, y, h, c, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a})" fill="${c}"><rect x="-3.6" y="${-h / 2}" width="7.2" height="${h}" rx="3.4"/><rect x="-5" y="-1.8" width="10" height="3.6" rx="1.8"/><path d="M0 ${-h / 2 + 4}V-4M0 4V${h / 2 - 4}" stroke="#fbf6e6" stroke-width="1.6" stroke-linecap="round"/></g>`;
const line = (y, h, xs, c = GREEN) => xs.map(x => [x, y, h, c]);
const BAMBOO = {
  2: [[30, 19, 28, GREEN], [30, 53, 28, BLUE]],
  3: [[30, 19, 28, GREEN], ...line(53, 28, [17, 43])],
  4: [[17, 19, 28, GREEN], [43, 19, 28, BLUE], [17, 53, 28, BLUE], [43, 53, 28, GREEN]],
  5: [...line(19, 28, [12, 48]), [30, 36, 30, RED], ...line(53, 28, [12, 48])],
  6: [...line(19, 28, [12, 30, 48]), ...line(53, 28, [12, 30, 48], BLUE)],
  7: [[30, 13, 19, RED], ...line(36, 20, [12, 30, 48]), ...line(59, 20, [12, 30, 48])],
  8: [...line(19, 28, [8, 52]), [22, 20, 24, GREEN, 32], [38, 20, 24, GREEN, -32], ...line(53, 28, [8, 52], BLUE), [22, 52, 24, BLUE, -32], [38, 52, 24, BLUE, 32]],
  9: [[13, RED], [36, GREEN], [59, BLUE]].flatMap(([y, c]) => line(y, 20, [12, 30, 48], c)),
};
const bird = `<path d="M20 40C10 50 8 60 9 68M24 43C18 53 17 61 19 69M29 45C27 54 27 61 30 68" fill="none" stroke="${GREEN}" stroke-width="4.4" stroke-linecap="round"/>
  <path d="M15 40C14 26 26 25 32 17C35 8 49 8 50 18C51 30 44 47 29 48C21 48 16 46 15 40Z" fill="${GREEN}"/>
  <path d="M20 38C24 28 34 29 39 26C39 37 32 44 24 43Z" fill="${RED}"/><path d="M49 14L58 18L50 21Z" fill="${GOLD}"/>
  <path d="M38 10C35 5 36 3 33 1M42 9C41 5 42 3 41 1" stroke="${RED}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
  <circle cx="43" cy="16" r="3" fill="#fbf6e6"/><circle cx="43.6" cy="16" r="1.5" fill="${INK}"/><path d="M36 47V60M31 60H42" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;

const petals = (n, cx, cy, d, rx, ry, c) => ring(n).map(a => `<ellipse cx="${cx}" cy="${cy - d}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
const flowerArt = {
  1: `<path d="M8 68C18 58 24 50 30 40" stroke="#6b3f24" stroke-width="4" stroke-linecap="round"/>` + petals(5, 32, 34, 12, 8.5, 9.5, PINK) + `<circle cx="32" cy="34" r="5" fill="#ffd257"/>`,
  2: `<path d="M30 40C29 54 26 62 20 69M30 48C38 54 46 54 53 48" stroke="${GREEN}" stroke-width="3.6" stroke-linecap="round" fill="none"/>` + petals(3, 31, 34, 13, 6.5, 13, '#7d4bb3') + petals(1, 31, 34, -9, 7.5, 9, '#b98be0') + `<circle cx="31" cy="35" r="4" fill="#ffd257"/>`,
  3: `<path d="M30 44V70M30 62C38 62 42 58 44 54" stroke="${GREEN}" stroke-width="3.6" stroke-linecap="round" fill="none"/>` + petals(14, 30, 34, 14, 3.6, 8.5, GOLD) + petals(9, 30, 34, 7, 3, 6, '#f3b93a') + `<circle cx="30" cy="34" r="4" fill="${RED}"/>`,
  4: stick(22, 48, 42, GREEN) + stick(37, 42, 54, GREEN) + `<path d="M37 26C46 16 52 17 57 14C56 24 48 29 37 26ZM22 38C14 30 9 32 4 29C6 38 13 42 22 38Z" fill="#3c9a5f"/>`,
};
const seasonArt = {
  1: `<path d="M30 69V38" stroke="${GREEN}" stroke-width="4.4" stroke-linecap="round"/><path d="M30 46C28 28 16 24 6 25C8 40 18 48 30 46ZM30 40C31 22 42 16 54 17C54 32 44 42 30 40Z" fill="#3c9a5f"/>`,
  2: ring(8).map(a => `<path d="M30 14L34.5 23H25.5Z" fill="${GOLD}" transform="rotate(${a} 30 41)"/>`).join('') + `<circle cx="30" cy="41" r="14" fill="${RED}"/>`,
  3: `<path d="M30 15L36 27L46 22L44 34L56 36L46 45L49 53L33 51L32 69H28L27 51L11 53L14 45L4 36L16 34L14 22L24 27Z" fill="#cf5a14"/><path d="M30 26V51M30 46L18 38M30 46L42 38" stroke="#fbf6e6" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
  4: ring(6).map(a => `<path d="M30 42V17M30 25L23 19M30 25L37 19" stroke="#2f7fb8" stroke-width="3.6" stroke-linecap="round" fill="none" transform="rotate(${a} 30 42)"/>`).join(''),
};

function art(f) {
  const n = +f[1];
  switch (f[0]) {
    case 'c': return glyph(NUM[n], 34, 20, 33, BLUE) + glyph('萬', 32, 52, 36, RED) + corner(n, INK);
    case 'r': return n === 1 ? bigCoin : CIRCLES[n].map(a => coin(...a)).join('');
    case 'b': return n === 1 ? bird : BAMBOO[n].map(a => stick(...a)).join('');
    case 'v': return glyph(WINDS[n][0], 31, 41, 53, INK) + corner(WINDS[n][1], BLUE);
    case 'd': return n === 1 ? glyph('中', 30, 36, 60, RED) : n === 2 ? glyph('發', 30, 36, 56, GREEN)
      : `<rect x="8" y="7" width="44" height="58" rx="4" fill="none" stroke="${BLUE}" stroke-width="5"/><rect x="16" y="15" width="28" height="42" rx="2" fill="none" stroke="${BLUE}" stroke-width="2"/>`;
    // Teinte de fond : rose = fleurs, bleu = saisons (chaque famille va ensemble)
    case 'f': return `<rect x="1" y="1" width="58" height="70" rx="6" fill="#ffd3df"/>${flowerArt[n]}`;
    default: return `<rect x="1" y="1" width="58" height="70" rx="6" fill="#c5e4f3"/>${seasonArt[n]}`;
  }
}

const cache = {};
export const faceSvg = f => (cache[f] ??= `<svg viewBox="0 0 60 72" aria-hidden="true">${art(f)}</svg>`);

export function faceName(f) {
  const n = +f[1];
  return {
    c: () => `${n} de caractère`, r: () => `${n} de cercle`, b: () => `${n} de bambou`, v: () => WINDS[n][2],
    d: () => ['', 'Dragon rouge', 'Dragon vert', 'Dragon blanc'][n], f: () => `Fleur, ${FLOWERS[n]}`, s: () => `Saison, ${SEASONS[n]}`,
  }[f[0]]();
}
