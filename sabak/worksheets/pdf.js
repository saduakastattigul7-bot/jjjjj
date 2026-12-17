// node pdf.js <out.pdf> [s] [png-prefix]
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'ws.html') + '?s=' + (process.argv[3] || 'all'));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  if (process.argv[4]) { const els = await p.$$('section.pg'); for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: `${process.argv[4]}${i}.png` }); }
  else await p.pdf({ path: process.argv[2], format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 }, preferCSSPageSize: true });
  console.log('errors', errs); await b.close(); })();
