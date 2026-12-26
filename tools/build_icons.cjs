// Fabrique les icônes. Usage : node tools/build_icons.cjs (Playwright requis)
const { chromium } = require('playwright');
(async () => {
  const { faceSvg } = await import('../js/faces.js');
  const b = await chromium.launch(), p = await b.newPage();
  for (const [name, px, k] of [['icon-192', 192, .62], ['icon-512', 512, .62], ['icon-maskable', 512, .5], ['apple-touch-icon', 180, .62]]) {
    await p.setViewportSize({ width: px, height: px });
    const w = px * k, d = w * .13;
    await p.setContent(`<body style="margin:0;height:100vh;display:grid;place-items:center;background:#7d1a16"><div style="position:relative;left:${-d / 2}px;top:${-d / 2}px;width:${w}px;height:${w * 1.2}px;border-radius:${w * .13}px;background:#fbf6e6;box-shadow:${d / 2}px ${d / 2}px 0 #d9cba4,${d}px ${d}px 0 #17805a,${d * 1.8}px ${d * 1.9}px ${d * 1.5}px #2005049a">${faceSvg('d1').replace('<svg', '<svg style="position:absolute;inset:6%;width:88%;height:88%"')}</div>`);
    await p.screenshot({ path: `${__dirname}/../icons/${name}.png` });
  }
  await b.close();
})();
