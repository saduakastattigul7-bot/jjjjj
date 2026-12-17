// Тексеру: берілген уақыттардағы кадрларды суретке түсіру
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const times = process.argv.slice(3).map(Number);
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../site/index.html') + '?rec=1');
  await p.evaluate(() => document.fonts.ready);
  const tl = await p.evaluate(() => window.__timeline());
  console.log('total', tl.total.toFixed(1), 'kf', tl.kf.toFixed(2), 'base', tl.base.toFixed(1));
  for (const t of times) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: `${out}/t${String(t).padStart(6, '0')}.png` }); }
  console.log('errors', errs);
  await b.close();
})();
