// Анимацияны кадрлап түсіреді: node render.js preview  |  node render.js full
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const TL = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8'));
const FPS = 25;
(async () => {
  const mode = process.argv[2] || 'preview';
  const outDir = process.argv[3] || path.join(__dirname, mode === 'full' ? 'frames' : 'preview');
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.addInitScript(`window.TIMELINE = ${JSON.stringify(TL)};`);
  await p.goto('file://' + path.join(__dirname, 'video.html'));
  await p.evaluate(() => document.fonts.ready);
  const total = await p.evaluate(() => window.TOTAL);
  if (mode === 'preview') {
    for (const s of TL) {
      const t = s.start + Math.min(s.dur - 0.6, 5);
      await p.evaluate(t => renderAt(t), t);
      await p.screenshot({ path: path.join(outDir, s.id + '.png') });
    }
  } else {
    const n = Math.ceil(total * FPS);
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => renderAt(t), i / FPS);
      await p.screenshot({ path: path.join(outDir, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
      if (i % 250 === 0) console.log('frame', i, '/', n);
    }
  }
  console.log('total', total);
  await b.close();
})();
