const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../site/index.html') + '?rec=1');
  const tl = await p.evaluate(() => window.__timeline()); require('fs').writeFileSync(process.argv[2], JSON.stringify(tl)); await b.close(); })();
