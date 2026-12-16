// HTML -> PDF (A4): node make_pdf.js <input.html> <output.pdf> [preview.png]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [inp, out, prev] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('file://' + path.resolve(inp)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  if (prev) await p.screenshot({ path: prev, fullPage: true });
  await p.pdf({ path: out, format: 'A4', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: true });
  await b.close(); console.log('ok', out);
})();
