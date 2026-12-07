// Colourful 3D cartoon-style homework worksheets -> PDF (A4) + PNG previews.
// usage: node worksheets.js <outDir>
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const photo = f => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, '..', 'media', 'portret', f + '.jpg')).toString('base64');
const out = process.argv[2] || path.join(__dirname, '..', 'uy_zhumysy');

/* ---------- 3D cartoon characters (SVG) ---------- */
const eyes = (x1, x2, y, r = 13, look = 2) => [x1, x2].map(x => `
  <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="url(#eyeW)" stroke="#3a2a1e" stroke-width="2.4"/>
  <circle cx="${x + look}" cy="${y + 2}" r="${r * .62}" fill="url(#iris)"/>
  <circle cx="${x + look}" cy="${y + 2}" r="${r * .32}" fill="#1d1410"/>
  <circle cx="${x + look - r * .25}" cy="${y - r * .2}" r="${r * .22}" fill="#fff"/>
  <circle cx="${x + look + r * .25}" cy="${y + r * .35}" r="${r * .1}" fill="#fff"/>`).join('');
const DEFS = `<defs>
 <radialGradient id="eyeW" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6ee"/></radialGradient>
 <radialGradient id="iris" cx=".4" cy=".35"><stop offset="0" stop-color="#8a5a2c"/><stop offset="1" stop-color="#3f2410"/></radialGradient>
 <radialGradient id="sunB" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff3a6"/><stop offset=".45" stop-color="#ffcc3d"/><stop offset="1" stop-color="#f08a1c"/></radialGradient>
 <linearGradient id="ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#f3a12a"/></linearGradient>
 <radialGradient id="moonB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f4f8ff"/><stop offset=".55" stop-color="#b9c8de"/><stop offset="1" stop-color="#7d91b0"/></radialGradient>
 <linearGradient id="cov" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5cc0ea"/><stop offset="1" stop-color="#1b628c"/></linearGradient>
 <linearGradient id="pg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efe1c2"/></linearGradient>
 <linearGradient id="goldF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe59a"/><stop offset=".5" stop-color="#e3a937"/><stop offset="1" stop-color="#a86d12"/></linearGradient>
 <linearGradient id="pen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd25e"/><stop offset=".5" stop-color="#ffbf2e"/><stop offset="1" stop-color="#d98b10"/></linearGradient>
 <radialGradient id="cheek"><stop offset="0" stop-color="#ff8f8f" stop-opacity=".75"/><stop offset="1" stop-color="#ff8f8f" stop-opacity="0"/></radialGradient>
 <radialGradient id="shadow"><stop offset="0" stop-color="#4b3410" stop-opacity=".35"/><stop offset="1" stop-color="#4b3410" stop-opacity="0"/></radialGradient>
</defs>`;
const sun = (w = 150) => `<svg width="${w}" height="${w}" viewBox="0 0 200 200">${DEFS}
 <ellipse cx="100" cy="188" rx="58" ry="9" fill="url(#shadow)"/>
 ${[...Array(10)].map((_, i) => `<path d="M100 8 Q110 30 100 40 Q90 30 100 8Z" fill="url(#ray)" transform="rotate(${i * 36} 100 100) translate(0 ${i % 2 ? 8 : 0})"/>`).join('')}
 <circle cx="100" cy="100" r="58" fill="url(#sunB)"/>
 <ellipse cx="80" cy="70" rx="22" ry="12" fill="#fff" opacity=".55" transform="rotate(-30 80 70)"/>
 ${eyes(80, 120, 94, 13, 2)}
 <circle cx="66" cy="118" r="12" fill="url(#cheek)"/><circle cx="134" cy="118" r="12" fill="url(#cheek)"/>
 <path d="M84 120 Q100 138 116 120 Q100 128 84 120Z" fill="#8a2f1f" stroke="#8a2f1f" stroke-width="3" stroke-linejoin="round"/>
 <path d="M72 76 Q80 70 88 74 M112 74 Q120 70 128 76" stroke="#8a4a10" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`;
const moon = (w = 150) => `<svg width="${w}" height="${w}" viewBox="0 0 200 200">${DEFS}
 <ellipse cx="100" cy="188" rx="50" ry="8" fill="url(#shadow)"/>
 <path d="M120 22 A80 80 0 1 0 170 150 A62 62 0 1 1 120 22Z" fill="url(#moonB)"/>
 <ellipse cx="72" cy="64" rx="16" ry="9" fill="#fff" opacity=".6" transform="rotate(-40 72 64)"/>
 <circle cx="62" cy="140" r="8" fill="#9aaac4" opacity=".6"/><circle cx="48" cy="104" r="5" fill="#9aaac4" opacity=".6"/>
 <path d="M70 100 Q80 108 90 100 M100 104 Q110 112 120 104" stroke="#3a3f5a" stroke-width="4" fill="none" stroke-linecap="round"/>
 <circle cx="72" cy="122" r="10" fill="url(#cheek)"/><path d="M90 128 Q98 134 106 128" stroke="#3a3f5a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
 <text x="150" y="60" font-size="26" font-weight="900" fill="#7d91b0" font-family="Nunito">z</text><text x="168" y="38" font-size="18" font-weight="900" fill="#9aaac4" font-family="Nunito">z</text></svg>`;
const book = (w = 160) => `<svg width="${w}" height="${w * .9}" viewBox="0 0 220 200">${DEFS}
 <ellipse cx="110" cy="188" rx="80" ry="10" fill="url(#shadow)"/>
 <path d="M10 40 Q60 18 110 42 Q160 18 210 40 V170 Q160 150 110 176 Q60 150 10 170Z" fill="url(#cov)"/>
 <path d="M20 44 Q62 26 106 46 V166 Q62 148 20 162Z" fill="url(#pg)"/><path d="M114 46 Q158 26 200 44 V162 Q158 148 114 166Z" fill="#fffdf6"/>
 <path d="M14 42 Q60 22 108 44" stroke="#fff" stroke-width="3" opacity=".5" fill="none"/>
 ${eyes(70, 150, 92, 17, 3)}
 <circle cx="44" cy="124" r="13" fill="url(#cheek)"/><circle cx="176" cy="124" r="13" fill="url(#cheek)"/>
 <path d="M92 124 Q110 146 128 124 Q110 132 92 124Z" fill="#8a2f1f" stroke="#8a2f1f" stroke-width="3" stroke-linejoin="round"/>
 <path d="M6 96 Q-8 74 4 56" stroke="#1b628c" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="5" cy="52" r="9" fill="#5cc0ea"/></svg>`;
const pencil = (w = 120) => `<svg width="${w}" height="${w * 1.3}" viewBox="0 0 120 160">${DEFS}
 <ellipse cx="60" cy="152" rx="34" ry="6" fill="url(#shadow)"/>
 <g transform="rotate(14 60 80)"><rect x="34" y="20" width="52" height="96" rx="10" fill="url(#pen)"/><rect x="34" y="8" width="52" height="20" rx="8" fill="#ff8c8c"/><rect x="34" y="24" width="52" height="8" fill="#c9c9d6"/>
 <path d="M34 114 L60 150 L86 114Z" fill="#f6d7a7"/><path d="M52 138 L60 150 L68 138Z" fill="#3a2a1e"/>
 <rect x="40" y="34" width="8" height="76" rx="4" fill="#fff" opacity=".4"/>
 ${eyes(50, 72, 60, 8, 1)}<path d="M52 82 Q61 92 70 82" stroke="#8a2f1f" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>`;
const frame = (img) => `<svg width="170" height="206" viewBox="0 0 190 230">${DEFS}
 <ellipse cx="95" cy="222" rx="70" ry="7" fill="url(#shadow)"/>
 <rect x="4" y="4" width="182" height="210" rx="22" fill="url(#goldF)"/>
 <rect x="10" y="8" width="170" height="16" rx="8" fill="#fff" opacity=".35"/>
 <rect x="20" y="20" width="150" height="178" rx="14" fill="#fffdf6" stroke="#a86d12" stroke-width="2"/>
 <clipPath id="ph"><rect x="22" y="22" width="146" height="174" rx="12"/></clipPath>
 <image href="${img}" x="22" y="22" width="146" height="174" preserveAspectRatio="xMidYMin slice" clip-path="url(#ph)"/></svg>`;

/* ---------- page template ---------- */
const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:Nunito,'DejaVu Sans',sans-serif;color:#24303b;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:9mm 11mm 8mm;position:relative;overflow:hidden;background:radial-gradient(circle at 85% 6%,#fff3c4 0,transparent 30%),linear-gradient(180deg,#fdf6e3,#eef8fc 60%,#e9f6ea)}
.page::before{content:"";position:absolute;inset:0;background-image:radial-gradient(#e7d6a7 1.2px,transparent 1.3px);background-size:22px 22px;opacity:.45}
.page>*{position:relative}
.hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px 10px 22px;border-radius:26px;background:linear-gradient(135deg,var(--c1),var(--c2));box-shadow:0 7px 0 var(--c3),0 14px 24px rgba(60,40,0,.18);min-height:104px}
.hd .tx small{display:inline-block;font-weight:900;font-size:12px;background:rgba(255,255,255,.75);padding:3px 12px;border-radius:999px;color:#24303b}
.t3d{font-family:Lora,serif;font-weight:700;font-size:31px;line-height:1.05;color:#fff;margin:6px 0 3px;text-shadow:0 1px 0 var(--c3),0 2px 0 var(--c3),0 3px 0 var(--c3),0 4px 0 var(--c3),0 5px 0 var(--c3),0 8px 10px rgba(0,0,0,.25)}
.hd .tx p{margin:0;font-weight:800;color:#fff;font-size:13.5px;text-shadow:0 1px 2px rgba(0,0,0,.25)}
.chars{display:flex;align-items:flex-end;gap:0;margin:-14px -6px -12px 0}
.plate{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 10px}
.plate span{background:#fff;border-radius:16px;padding:6px 12px;font-weight:800;font-size:13px;box-shadow:0 4px 0 #e2cf9e,0 6px 12px rgba(60,40,0,.1)}
.plate b{color:#1b628c}
.card{background:#fff;border-radius:20px;padding:11px 15px 9px;margin-bottom:10px;box-shadow:0 5px 0 var(--sh,#e6d6ae),0 10px 18px rgba(60,40,0,.1);border:2px solid rgba(255,255,255,.8)}
.card h3{margin:0 0 4px;font-family:Lora,serif;font-size:16.5px;display:flex;align-items:center;gap:9px}
.card h3 i{font-style:normal;width:27px;height:27px;border-radius:9px;display:inline-grid;place-items:center;color:#fff;font-family:Nunito;font-weight:900;font-size:14px;background:linear-gradient(135deg,var(--k1,#5cc0ea),var(--k2,#1b628c));box-shadow:0 3px 0 rgba(0,0,0,.18)}
.card p{margin:0 0 4px;font-size:12.5px;font-weight:600;color:#56606b}
.ln{background:repeating-linear-gradient(180deg,transparent 0 28px,#c3d1db 28px 30px);height:calc(var(--n)*30px)}
.tt{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.col{border-radius:18px;padding:8px 12px 8px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.06)}
.col.l{background:linear-gradient(180deg,#fff4c9,#fffbe9)}.col.d{background:linear-gradient(180deg,#dfe8f4,#f3f6fb)}
.col h4{margin:0 0 2px;display:flex;align-items:center;gap:6px;font-family:Lora,serif;font-size:16px}
.mini{display:flex;gap:10px;align-items:center;font-size:12.5px;font-weight:700;color:#56606b}
.adal{--sh:#b9ddb9;background:linear-gradient(90deg,#e9f7e9,#fffbea)}
.adal h3 i{--k1:#7bd08f;--k2:#2f7d49}
.chk{display:grid;grid-template-columns:1fr auto;gap:6px 14px;font-size:13px;font-weight:700;align-items:center}
.chk .bx{display:inline-block;width:17px;height:17px;border:2.5px solid #2f8fc4;border-radius:5px;vertical-align:-3px;margin-right:8px;background:#fff}
.stars{font-size:22px;color:#e3a937;letter-spacing:3px;text-align:right}
.ft{position:absolute;left:11mm;right:11mm;bottom:5mm;display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:#8a8f96}
.row{display:grid;grid-template-columns:172px 1fr;gap:14px;margin-bottom:10px}
.fld{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:end;font-weight:800;font-size:13.5px;margin-bottom:6px}
.fld .u{border-bottom:2px solid #c9d6df;height:24px}
.hint{font-size:11.5px;font-weight:700;color:#7a6a3e;background:#fff7dc;border-radius:12px;padding:6px 10px;margin-top:4px}
`;
const sheet = (o, inner) => `<!DOCTYPE html><html lang="kk"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@700&family=Nunito:wght@600;700;800;900&display=swap" rel="stylesheet"><style>${CSS}</style></head>
<body><div class="page" style="--c1:${o.c1};--c2:${o.c2};--c3:${o.c3}">
 <div class="hd"><div class="tx"><small>${o.kick}</small><div class="t3d">${o.title}</div><p>${o.sub}</p></div><div class="chars">${o.chars}</div></div>
 ${inner}
 <div class="ft"><span>Кеңестік Қазақстандағы әдебиет және өнер · §27–28</span><span>Үйге тапсырма</span></div>
</div></body></html>`;

/* ---------- content ---------- */
const PAIRS = [
  { f: 'pair_1', who: 'Әнел, Жібек', label: 'Жұп', person: 'Мұхтар Әуезов', work: '«Абай жолы»', page: '76–77, 80-беттер' },
  { f: 'pair_2', who: 'Қапар Ерқанат, Серік Ерқанат, Әділхан', label: 'Үштік', person: 'Олжас Сүлейменов', work: '«Аз и Я»', page: '79, 81-беттер' }];
const PORT = [
  { s: 'Әнел', n: 'Күләш Байсейітова', img: 'baiseitova', p: '80-бет', c: ['#5cc0ea', '#2f8fc4', '#1b628c'] },
  { s: 'Жібек', n: 'Мұхтар Әуезов', img: 'auezov', p: '76-бет', c: ['#7bd08f', '#3f9d5c', '#2a6e40'] },
  { s: 'Қапар Ерқанат', n: 'Бауыржан Момышұлы', img: 'momyshuly', p: '78-бет', c: ['#ffb36b', '#ef7f3a', '#b95818'] },
  { s: 'Серік Ерқанат', n: 'Ілияс Есенберлин', img: 'esenberlin', p: '78–79-беттер', c: ['#f59a9a', '#de5f5f', '#a63a3a'] },
  { s: 'Әділхан', n: 'Олжас Сүлейменов', img: 'suleimenov', p: '79-бет', c: ['#a8a2f0', '#7469d8', '#4d43a8'] }];

const pairHtml = x => sheet({ kick: 'Жұптық жұмыс · 2 балл', title: 'Жарық пен көлеңке', sub: `${x.person} және ${x.work}: жетістік пен идеологиялық қысым · оқулық, ${x.page}`, c1: '#ffcf4d', c2: '#7d93b8', c3: '#5a6c8c', chars: sun(132) + moon(118) }, `
 <div class="plate"><span>${x.label}: <b>${x.who}</b></span><span>Тұлға: <b>${x.person}</b></span></div>
 <div class="card"><h3><i>1</i>Т-кесте: әр бағанға кемінде 3 дерек жазыңдар</h3>
  <div class="tt">
   <div class="col l"><h4>${sun(30)} Жарық — жетістіктері</h4><div class="ln" style="--n:5"></div></div>
   <div class="col d"><h4>${moon(30)} Көлеңке — идеологиялық қысым</h4><div class="ln" style="--n:5"></div></div>
  </div></div>
 <div class="card" style="--k1:#ffcf4d;--k2:#d9a131"><h3><i>2</i>Ортақ қорытынды</h3><p>Кеңестік идеология бұл туындыға және оның авторына қалай әсер етті? Дәлел келтіріңдер.</p><div class="ln" style="--n:3"></div></div>
 <div class="card" style="--k1:#f59a9a;--k2:#c94a4a"><h3><i>3</i>Ойланайық</h3><p>Егер сендер осы тұлғаның орнында болсаңдар, қысымға қалай жауап берер едіңдер? Неге?</p><div class="ln" style="--n:2"></div></div>
 <div class="card adal"><h3><i>✓</i>Адал азамат</h3><p>Бұл тұлғаның қандай қасиеті (шыншылдық, еңбекқорлық, батылдық, жауапкершілік) бізге үлгі?</p><div class="ln" style="--n:2"></div></div>
 <div class="card" style="padding-bottom:12px"><div class="chk">
  <span><span class="bx"></span>Туындының жетістіктері мен оған көрсетілген идеологиялық қысымды ажыраттық</span><b>1 балл</b>
  <span><span class="bx"></span>Идеологияның мәдениетке әсері туралы дәлелді қорытынды жасадық</span><b>1 балл</b>
  <span class="mini">Өзімізді бағалаймыз:</span><span class="stars">☆☆☆☆☆</span></div></div>`);

const portHtml = x => sheet({ kick: 'Жеке жұмыс · 3 балл', title: 'Тарихи портрет', sub: `${x.n}: өмірі, туындысы, идеясы және тарихи маңызы`, c1: x.c[0], c2: x.c[1], c3: x.c[2], chars: book(150) + pencil(92) }, `
 <div class="plate"><span>Оқушы: <b>${x.s}</b></span><span>Тұлға: <b>${x.n}</b></span><span>Оқулық: <b>${x.p}</b> · 83-б., 2-тапсырма</span></div>
 <div class="row"><div>${frame(photo(x.img))}</div>
  <div class="card" style="margin:0"><h3><i>1</i>Кім? Өмірі мен қызметі</h3>
   <div class="fld">Өмір жылдары:<span class="u"></span></div>
   <div class="fld">Туған жері:<span class="u"></span></div>
   <div class="fld">Қызметі, атағы:<span class="u"></span></div>
   <div class="fld">Басты туындылары / рөлдері:<span class="u"></span></div><div class="ln" style="--n:1"></div>
  </div></div>
 <div class="card" style="--k1:#ffcf4d;--k2:#d9a131"><h3><i>2</i>Туындыда қоғамдық өмір қалай бейнеленген?</h3><p>Қай кезең, қандай адамдар, қандай оқиғалар суреттелген?</p><div class="ln" style="--n:3"></div></div>
 <div class="card" style="--k1:#f59a9a;--k2:#c94a4a"><h3><i>3</i>Идеялық бағыты және тарихи маңызы</h3><p>Туынды қандай идеяны ұстанды? Кеңестік идеология оған әсер етті ме? Бүгін біз үшін неге маңызды?</p><div class="ln" style="--n:3"></div></div>
 <div class="card adal"><h3><i>✓</i>Адал азамат құндылығы</h3><p>Бұл тұлғадан қандай құндылықты үйрендім? Неге?</p><div class="ln" style="--n:2"></div></div>
 <div class="card" style="padding-bottom:12px"><div class="chk">
  <span><span class="bx"></span>Тұлғаның өмірі мен қызметі туралы нақты деректер бердім</span><b>1 балл</b>
  <span><span class="bx"></span>Басты туындысын атап, ондағы қоғамдық өмірдің бейнеленуін сипаттадым</span><b>1 балл</b>
  <span><span class="bx"></span>Туындының идеялық бағыты мен тарихи маңызын бағаладым</span><b>1 балл</b>
  <span class="mini">Өзімді бағалаймын:</span><span class="stars">☆☆☆☆☆</span></div></div>`);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
  const jobs = [...PAIRS.map(x => [x.f, pairHtml(x)]), ...PORT.map((x, i) => ['zheke_' + (i + 1), portHtml(x)])];
  const htmls = [];
  for (const [f, html] of jobs) {
    await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const h = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.page>.card,.page>.row')].map(e => e.getBoundingClientRect().bottom)));
    await p.pdf({ path: path.join(out, f + '.pdf'), format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
    await p.screenshot({ path: path.join(out, f + '.png'), clip: { x: 0, y: 0, width: 794, height: 1123 } });
    htmls.push(html.match(/<div class="page"[\s\S]*<\/div><\/body>/)[0].replace('</body>', ''));
    console.log(f, 'content height', h);
  }
  // one combined file for printing everything at once
  const head = jobs[0][1].split('<body>')[0];
  await p.setContent(head + '<body>' + htmls.join('') + '</body></html>', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: path.join(out, 'barlyq_paraqtar.pdf'), format: 'A4', printBackground: true });
  await b.close();
})();
