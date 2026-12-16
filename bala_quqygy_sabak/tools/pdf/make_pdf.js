// PDF жұмыс парақтарын жасау: node tools/pdf/make_pdf.js
const { chromium } = require('playwright');
const path = require('path');
const NAMES = ['Құдірет','Айару','Мұхаммад','Нұрай','Таңым','Аян','Нұрдаулет','Нұрсұлтан','Алуа','Медина','Қасиет','Асылай','Дулат','Мирас','Балауса','Серік','Жансезім','Гүлназ'];
const OUT = path.join(__dirname, '..', '..', 'pdf');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [mode, file] of [['pair', 'Juptyq_jumys_paragy.pdf'], ['jeke', 'Jeke_jumys_paragy.pdf'], ['jeke-names', 'Jeke_jumys_paragy_atymen.pdf'], ['group', 'Toptyq_jumys_paragy.pdf']]) {
    await p.goto('file://' + path.join(__dirname, 'worksheets.html'));
    await p.evaluate(([m, n]) => window.build(m, n), [mode, NAMES]);
    await p.waitForTimeout(300);
    await p.pdf({ path: path.join(OUT, file), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log(file);
  }
  await b.close();
})();
