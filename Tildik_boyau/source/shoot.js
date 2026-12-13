// Тексеру: әр слайдтың скриншоты және консоль қателері.
// node shoot.js <out_dir>
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const out = process.argv[2] || ".";
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await p.goto("file://" + path.resolve(__dirname, "..", "Tildik_boyau_prezentatsiya.html"));
  await p.waitForTimeout(800);
  const n = await p.$$eval(".slide", (s) => s.length);
  for (let i = 0; i < n; i++) {
    if (i === 6) {
      // интерактив: 3 дұрыс, 1 қате
      await p.waitForTimeout(1500);
      for (const k of ["1", "2", "3", "3"]) { await p.keyboard.press(k); await p.waitForTimeout(400); }
    }
    await p.waitForTimeout(i === 0 ? 3800 : 2400);
    await p.screenshot({ path: path.join(out, `slide${String(i + 1).padStart(2, "0")}.png`) });
    if (i === 6) {
      for (const k of ["1", "3", "2"]) { await p.keyboard.press(k); await p.waitForTimeout(500); }
      await p.waitForTimeout(1200);
      await p.screenshot({ path: path.join(out, `slide07b.png`) });
    }
    await p.keyboard.press("ArrowRight");
  }
  // модаль, жазбалар
  await p.keyboard.press("Home"); for (let i = 0; i < 4; i++) await p.keyboard.press("ArrowRight");
  await p.waitForTimeout(1500);
  await p.click(".hs[data-n='03']"); await p.waitForTimeout(500);
  await p.click("#showKey"); await p.waitForTimeout(500);
  await p.screenshot({ path: path.join(out, "modal.png") });
  await p.keyboard.press("Escape"); await p.keyboard.press("n"); await p.keyboard.press("t"); await p.waitForTimeout(1200);
  await p.screenshot({ path: path.join(out, "notes.png") });
  console.log("errors:", errs.length ? errs.join("\n") : "none");
  await b.close();
})();
