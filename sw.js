// Hors connexion : tout est servi depuis le cache.
// À chaque modification publiée, augmenter le numéro de CACHE : c'est ce qui fait apparaître le bandeau de mise à jour.
const CACHE = 'mahjong-v9';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/engine.js', 'js/layouts.js', 'js/shapes.js', 'js/levels.js', 'js/faces.js', 'js/glyphs.js',
  'fonts/zen-maru-gothic-latin-500-normal.woff2', 'fonts/zen-maru-gothic-latin-700-normal.woff2', 'fonts/zen-maru-gothic-latin-900-normal.woff2',
  'img/accueil.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  // La nouvelle version attend que le joueur touche le bandeau (message SKIP), ou le prochain lancement
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'SKIP') self.skipWaiting(); });
self.addEventListener('activate', e => {
  // Le domaine github.io est partagé avec d'autres applis : ne toucher qu'aux caches du mah-jong
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mahjong-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    // Cache vidé (par le téléphone ou une autre appli du même domaine) : on le reconstitue
    const res = await fetch(e.request);
    if (res.ok) c.put(e.request, res.clone());
    return res;
  }));
});
