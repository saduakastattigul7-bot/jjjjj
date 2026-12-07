// Жұмыс парақтарын PDF-ке шығару: node tools/make_pdf.js
const { chromium } = require("playwright");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [k, name] of [["pair", "Zhuptyk_zhumys_paragy.pdf"], ["solo", "Zheke_zhumys_paragy.pdf"]]) {
    await p.goto("file://" + path.join(ROOT, "tools", "worksheets.html") + "?k=" + k);
    await p.waitForFunction(() => window.READY === true);
    await p.pdf({ path: path.join(ROOT, "pdf", name), format: "A4", printBackground: true, preferCSSPageSize: true });
    console.log("PDF:", name);
  }
  await b.close();
})();
