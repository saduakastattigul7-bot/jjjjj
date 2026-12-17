const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const out = process.argv[2], off = (process.argv[3] || '6,-0.5').split(',').map(Number);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../site/index.html') + '?rec=1');
  await p.evaluate(() => document.fonts.ready);
  const tl = await p.evaluate(() => window.__timeline());
  console.log('total', tl.total.toFixed(1), 'kf', tl.kf.toFixed(2));
  const sw = tl.swaps.concat([tl.total + 0.5]);
  const times = [];
  for (let i = 0; i < sw.length - 1; i++) for (const o of off) times.push([i, o >= 0 ? sw[i] + o : sw[i + 1] + o - 0.6]);
  times.sort((a, b) => a[1] - b[1]);
  for (const [i, t] of times) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: `${out}/s${String(i).padStart(2, '0')}_${t.toFixed(1)}.png` }); }
  console.log(sw.map(x => x.toFixed(1)).join(' '));
  console.log('errors', errs);
  await b.close();
})();
