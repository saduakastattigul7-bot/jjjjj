// Жұмыс парақтарын (HTML + PDF) жасайды: node src/gen_parak.js
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
let uid = 0;
function kid(o) {
  const u = 'k' + (uid++); const { skin = '#f6c9a0', hair = '#3b2416', shirt = '#2b93ff', girl = false } = o;
  return `<svg viewBox="0 0 100 140" class="kid"><defs><radialGradient id="${u}h" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff3e6"/><stop offset=".45" stop-color="${skin}"/><stop offset="1" stop-color="#d9976b"/></radialGradient><linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shirt}"/><stop offset="1" stop-color="#0d3b73" stop-opacity=".55"/></linearGradient></defs>
<ellipse cx="50" cy="132" rx="30" ry="6" fill="#0d3b73" opacity=".15"/><path d="M22 130c0-26 12-40 28-40s28 14 28 40z" fill="url(#${u}s)"/><path d="M40 92l10 10 10-10" fill="#fff" opacity=".85"/>
${girl ? `<path d="M18 60c-6 30 2 46 14 50l4-40zM82 60c6 30-2 46-14 50l-4-40z" fill="${hair}"/>` : ''}<circle cx="50" cy="56" r="34" fill="url(#${u}h)"/><circle cx="17" cy="60" r="7" fill="${skin}"/><circle cx="83" cy="60" r="7" fill="${skin}"/>
<path d="M16 54c-2-26 18-36 34-36s36 8 34 36c-6-10-16-16-26-17-6 6-22 9-42 17z" fill="${hair}"/>${girl ? `<circle cx="78" cy="30" r="9" fill="#ff5d8f"/><circle cx="78" cy="30" r="3.5" fill="#ffd1e0"/>` : ''}
<ellipse cx="37" cy="58" rx="9" ry="11" fill="#fff"/><ellipse cx="63" cy="58" rx="9" ry="11" fill="#fff"/><circle cx="38" cy="60" r="6" fill="#3a2a1d"/><circle cx="64" cy="60" r="6" fill="#3a2a1d"/><circle cx="40" cy="57" r="2.4" fill="#fff"/><circle cx="66" cy="57" r="2.4" fill="#fff"/>
<circle cx="28" cy="72" r="5" fill="#ff8a8a" opacity=".45"/><circle cx="72" cy="72" r="5" fill="#ff8a8a" opacity=".45"/><path d="M41 75q9 9 18 0" stroke="#7a3b2a" stroke-width="3.2" fill="#fff" stroke-linecap="round"/></svg>`;
}
const CSS = `
@font-face{font-family:Nunito;font-weight:400;src:url(../fonts/Nunito-400.ttf) format('truetype')}
@font-face{font-family:Nunito;font-weight:700;src:url(../fonts/Nunito-700.ttf) format('truetype')}
@font-face{font-family:Nunito;font-weight:800;src:url(../fonts/Nunito-800.ttf) format('truetype')}
@font-face{font-family:Nunito;font-weight:900;src:url(../fonts/Nunito-900.ttf) format('truetype')}
@font-face{font-family:Rubik;font-weight:500;src:url(../fonts/Rubik-500.ttf) format('truetype')}
@font-face{font-family:Rubik;font-weight:700;src:url(../fonts/Rubik-700.ttf) format('truetype')}
@font-face{font-family:Rubik;font-weight:800;src:url(../fonts/Rubik-800.ttf) format('truetype')}
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font:12.5px/1.45 Nunito,Arial,sans-serif;color:#16263d;background:#dfeefc}
.pg{width:210mm;height:297mm;margin:0 auto 10px;position:relative;overflow:hidden;background:linear-gradient(180deg,var(--b1) 0%,#fffdf8 34%,#fffdf8 82%,var(--b2) 100%);page-break-after:always;padding:11mm 12mm 14mm}
.pg:last-child{page-break-after:auto}
.orn{position:absolute;left:0;right:0;bottom:0;height:11mm;opacity:.65}
.blob{position:absolute;border-radius:50%;filter:blur(1px);opacity:.55}
.hd{position:relative;display:flex;gap:10px;align-items:center;border-radius:22px;padding:12px 16px;color:#fff;background:linear-gradient(150deg,var(--c1),var(--c2));box-shadow:0 7px 0 var(--c3),0 14px 22px rgba(0,0,0,.18)}
.hd::after{content:"";position:absolute;inset:0;border-radius:22px;background:linear-gradient(115deg,rgba(255,255,255,.35),transparent 40%);pointer-events:none}
.hd h1{margin:0;font:800 25px/1.05 Rubik,sans-serif;text-shadow:0 2px 0 var(--c3),0 4px 0 rgba(0,0,0,.15)}
.hd .s{font-weight:800;opacity:.95;font-size:13px}
.hd .kids{display:flex;margin-left:auto;flex:none}
.kid{height:92px;width:66px;filter:drop-shadow(0 6px 5px rgba(0,0,0,.2))}
.pt{flex:none;display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffd34d 55%,#e9a600);color:#5b3a00;font:900 20px/1 Rubik;box-shadow:0 5px 0 #b77f00;text-align:center}
.pt small{display:block;font-size:10px}
.who{display:flex;gap:10px;margin:12px 0 8px;font-weight:800}
.who span{flex:1;border-bottom:2px dashed #9fb6d1;padding-bottom:2px}
.box{position:relative;background:#fff;border:2.5px solid var(--c1);border-radius:18px;padding:10px 13px 11px;margin-top:11px;box-shadow:0 6px 0 color-mix(in srgb,var(--c1) 35%,#fff)}
.box h2{margin:0 0 4px;font:800 15.5px Rubik;color:var(--c3);display:flex;align-items:center;gap:8px}
.box h2 i{font-style:normal;display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--c1);color:#fff;box-shadow:0 3px 0 var(--c3)}
.box p{margin:0 0 6px}
table{width:100%;border-collapse:collapse}
th,td{border:1.5px solid #cfdcec;padding:5px 7px;vertical-align:top;text-align:left}
th{background:color-mix(in srgb,var(--c1) 14%,#fff);color:var(--c3);font-size:11.5px}
td.w{height:46px}
td.ok{width:52px;text-align:center;font-size:15px;color:#9fb6d1}
.ln{height:23px;border-bottom:1.6px solid #b9cbe0}
.it{display:flex;gap:8px;margin-top:5px}
.it b.n{flex:none;display:inline-grid;place-items:center;width:21px;height:21px;border-radius:50%;background:var(--c1);color:#fff;font-size:11px;margin-top:1px}
.it>div{flex:1}
.cj{display:inline-block;background:linear-gradient(180deg,#fff3c9,#ffd75e);border-radius:7px;padding:0 6px;font-weight:900;color:#6a3f00;box-shadow:0 2px 0 #d9a520;margin:0 2px}
.desc{margin-top:11px;background:#f6faff;border-radius:14px;padding:8px 12px;border:1.5px dashed #9fb6d1}
.desc table td{font-size:11.5px;padding:3px 6px}
.desc td.c{width:56px;text-align:center}
.tip{font-size:11.5px;color:#4b5f78;margin-top:4px}
.adal{margin-top:10px;display:flex;gap:10px;align-items:center;background:linear-gradient(120deg,#fff8e1,#ffefc2);border:2px solid #ffd76a;border-radius:16px;padding:7px 12px;font-size:12px}
.adal b{color:#7a4a00}
.coin{flex:none;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffd34d 55%,#e9a600);box-shadow:0 3px 0 #b77f00;display:grid;place-items:center}
.ft{position:absolute;left:12mm;right:12mm;bottom:12.5mm;font-size:10px;color:#7d8fa6;display:flex;justify-content:space-between}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media screen{body{padding:14px 0}.pg{box-shadow:0 10px 30px rgba(0,0,0,.15)}}
`;
const orn = `<svg class="orn" viewBox="0 0 800 40" preserveAspectRatio="none"><defs><pattern id="ram" width="60" height="40" patternUnits="userSpaceOnUse"><path d="M30 38V22C30 9 16 6 12 13 8 20 15 25 20 21c3-3 0-7-3-5M30 22c0-13 14-16 18-9 4 7-3 12-8 8-3-3 0-7 3-5" fill="none" stroke="#1d7fe0" stroke-width="2.6" stroke-linecap="round"/><path d="M0 38H60" stroke="#ffb300" stroke-width="3"/></pattern></defs><rect width="800" height="40" fill="url(#ram)"/></svg>`;
const coin = `<div class="coin"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="#5b3a00" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8"/></svg></div>`;
const lines = n => Array.from({ length: n }, () => '<div class="ln"></div>').join('');
const desc = (rows, tot) => `<div class="desc"><table><tr><th>Дескриптор</th><th>Балл</th><th>Өзін-өзі бағалау</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td class="c"><b>${r[1]}</b></td><td class="c">☐</td></tr>`).join('')}<tr><td style="text-align:right"><b>Барлығы</b></td><td class="c"><b>${tot}</b></td><td class="c">____</td></tr></table></div>`;
function page(o) {
  return `<section class="pg" style="--c1:${o.c[0]};--c2:${o.c[1]};--c3:${o.c[2]};--b1:${o.b[0]};--b2:${o.b[1]}">
<div class="blob" style="width:70mm;height:70mm;right:-20mm;top:40mm;background:${o.b[0]}"></div><div class="blob" style="width:50mm;height:50mm;left:-18mm;top:150mm;background:${o.b[1]}"></div>
<div class="hd"><div><div class="s">${o.kicker}</div><h1>${o.title}</h1><div class="s">${o.sub}</div></div><div class="kids">${o.kids.map(kid).join('')}</div><div class="pt">${o.pt}<small>балл</small></div></div>
<div class="who">${o.who.map(w => `<span>${w}:</span>`).join('')}</div>
${o.body}
<div class="ft"><span>Қазақ тілі · 9-сынып · «Бала және жастар құқығы. Қарсылықты салалас құрмалас сөйлем»</span><span>Оқулық: М. Мамаева, 50–52-бет</span></div>${orn}</section>`;
}
const doc = (title, pages) => `<!DOCTYPE html><html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${CSS}</style></head><body>${pages.join('')}</body></html>`;

/* ---------- ТОПТЫҚ ---------- */
const G = [
  { n: 'Құқық сақшылары', m: '«Заңды білеміз — заңды сақтаймыз!»', c: ['#2b93ff', '#155fc0', '#0c3f85'], b: ['#cfe8ff', '#e3f1ff'], kids: [{ shirt: '#ffc531', girl: true }, { shirt: '#ff5d5d', hair: '#20140c' }],
    p: '51-бет, мәтіннің 1-азат жолы («Адамның шыр етіп жерге түскен минутынан...» — «...парызымыз.»)',
    q: ['Адам құқығын қорғайтын жалпыға ортақ құжат қай жылы қабылданды?', 'Бала құқығына арналған алғашқы құжат қалай аталады, қашан қабылданды?', 'Балалар құқығы туралы Конвенция қашан қабылданды? Оған қанша мемлекет кірді?', 'Қазақстанда «Балалар құқығы туралы» Заң қашан қабылданды?'],
    t2: 'Жай сөйлемдерді <b>қарсылықты салалас құрмалас</b> етіп біріктіріңдер. Әр сөйлемде басқа жалғаулық қолданыңдар: <span class="cj">бірақ</span><span class="cj">алайда</span><span class="cj">сонда да</span><span class="cj">дегенмен</span>. Үтірді ұмытпаңдар!',
    l: ['Баланың демалуға құқығы бар. Ол сабағын ұмытпауы керек.', 'Конвенцияны көп мемлекет қабылдады. Бала құқығы әлі де бұзылып жатады.', 'Мерует ата-анасының жанында болды. Ол еңбек жолын ерте бастады.', 'Заң баланы қорғайды. Әр азамат заңды өзі де сақтауы тиіс.'], ln: 2, t2n: '«Түрлендір»' },
  { n: 'Жас азаматтар', m: '«Құқығым — қорғаным, міндетім — абыройым!»', c: ['#22c79f', '#0e9a7b', '#086b55'], b: ['#c9f5e8', '#e2fbf3'], kids: [{ shirt: '#ffd84d', hair: '#5b3a1a' }, { shirt: '#ff8ad0', girl: true, hair: '#2a170c' }],
    p: '51-бет, мәтіннің 2-азат жолы («Конвенция — Бала құқығының әлемдік Конституциясы...») және 8-тапсырма',
    q: ['Конвенцияны неге «Бала құқығының әлемдік Конституциясы» деп атайды?', 'Конвенцияның 1-бабы бойынша кім бала деп саналады?', 'Жасөспірім мен жеткіншек Конвенциядағы бала құқығын пайдалана ала ма?', 'Қазақ танымында бала деп неше жасқа дейін айтады деп ойлайсыңдар?'],
    t2: 'Салалас құрмаластың <b>мағыналық түрін</b> анықтап (ыңғайлас, қарсылықты, себеп-салдар, кезектес, талғаулы), жалғаулығының астын сызыңдар. Ыңғайлас сөйлемді қарсылықты салаласқа айналдырыңдар.',
    l: ['Конвенция қабылданды, бірақ оны барлық ел бірден бекіткен жоқ.', 'Бала тынығуға құқылы, сондықтан мектепте демалыс күндері бар.', 'Мемлекет баланы қорғайды және оның дамуына жағдай жасайды.', 'Бірде ол кітап оқиды, бірде спортпен шұғылданады.', 'Не шетелге оқуға барады, не туған жерінде еңбек етеді.', 'Ол құқығын жақсы біледі, алайда міндетін ұмытып кетеді.'], ln: 0, t2n: '«Ажырат»', extra: '<p style="margin-top:6px"><b>Түрлендіру:</b></p>' + lines(2) },
  { n: 'Адал ұрпақ', m: '«Адалдық — ең биік құндылық!»', c: ['#ff8a5b', '#f05a3a', '#b23a20'], b: ['#ffdccd', '#fff0e8'], kids: [{ shirt: '#ffe07a', girl: true, hair: '#4a2a12' }, { shirt: '#2b93ff', hair: '#1b0f08' }],
    p: '52-бет, Конвенциядағы бала құқықтарының тізімі',
    q: ['Конвенция бойынша мемлекет әр балаға не кепілдік береді?', 'Бала кіммен бірге өмір сүруге құқылы?', 'Баланың қандай еркіндіктері бар?', 'Бала мектепте кінәлі болса, оны жазалауға, кемсітуге бола ма?'],
    t2: '«Құқық пен міндет» постеріне 4 <b>қарсылықты салалас</b> сөйлем жазыңдар: бірінші бөлігінде — құқық, екінші бөлігінде — міндет. Жалғаулықтар: <span class="cj">бірақ</span><span class="cj">алайда</span><span class="cj">дегенмен</span><span class="cj">әйтсе де</span>',
    l: ['Білім алу құқығы', 'Демалу құқығы', 'Пікір еркіндігі', 'Спортпен шұғылдану құқығы'], ln: 2, t2n: '«Құрастыр»' }];
const gDesc = desc([['Мәтін бойынша сұрақтарға болжаммен жауап береді', 1], ['Болжамын түпнұсқамен салыстырып, сәйкестігін белгілейді', 1], ['Салалас құрмаластың түрін ажыратады / қарсылықты салаласқа түрлендіреді', 1]], 3);
const gPages = G.flatMap((g, i) => {
  const base = { c: g.c, b: g.b, kids: g.kids, pt: 3, title: g.n, sub: g.m, who: ['Топ мүшелері', 'Күні'] };
  return [page({ ...base, kicker: `2-тапсырма · Топтық жұмыс · ${i + 1}-топ · 1-бет`,
    body: `<div class="box"><h2><i>1</i>«Болжам кестесі» · болжа да, салыстыр</h2><p><b>Мәтін:</b> ${g.p}. Алдымен мәтінді оқымай болжам жазыңдар, сосын оқып, түпнұсқамен салыстырыңдар. Сәйкес болса ✓, болмаса ✗ қойыңдар.</p>
<table><tr><th style="width:28%">Сұрақ</th><th>Біздің болжамымыз</th><th>Түпнұсқа (мәтінде)</th><th>✓ / ✗</th></tr>${g.q.map((q, j) => `<tr><td><b>${j + 1}.</b> ${q}</td><td class="w" style="height:112px"></td><td class="w"></td><td class="ok">☐</td></tr>`).join('')}</table>
<p class="tip">Ойланыңдар: болжамдарыңның қаншасы түпнұсқамен сәйкес келді? Неге?</p>${lines(2)}</div>
<div class="adal">${coin}<div><b>«Адал азамат» сәті · Заң және тәртіп.</b> Заң баланы қорғайды, алайда заңды сақтау — әр азаматтың өз міндеті.</div></div>` }),
  page({ ...base, kicker: `2-тапсырма · Топтық жұмыс · ${i + 1}-топ · 2-бет`, who: ['Топ', 'Хатшы'],
    body: `<div class="box"><h2><i>2</i>${g.t2n}</h2><p>${g.t2}</p>${g.l.map((s, j) => `<div class="it"><b class="n">${j + 1}</b><div>${s}${lines(g.ln + 1)}</div></div>`).join('')}${g.extra || ''}</div>
${gDesc}<div class="box" style="--c1:#ffb300;--c3:#8a5a00"><h2><i>★</i>Топ қорғауға дайындық</h2><p>Біздің ең қызықты табысымыз:</p>${lines(2)}</div>` })];
});

/* ---------- ЖҰПТЫҚ ---------- */
const P = ['Бала ойын ойнауға құқылы, бірақ ол сабағын да уақытында орындауы керек.', 'Конвенция 1989 жылы қабылданды, сондықтан бүгінде бала құқығы әлемде қорғалады.', 'Түрлі елдердің салты әр түрлі болса да, бала құқығы барлығына ортақ.', 'Төрехан шетелде оқыды, алайда туған жерін бір сәт те ұмытпады.', 'Мерует ата-анасының жанында болды және еңбекке ерте араласты.', 'Құқық — адамға берілген мүмкіндік, ал міндет — жауапкершілік.'];
const pPage = page({
  c: ['#22c79f', '#0e9a7b', '#086b55'], b: ['#c9f5e8', '#fff3d6'], kids: [{ shirt: '#ffc531', girl: true }, { shirt: '#2b93ff', hair: '#20140c' }], pt: 2,
  kicker: '3-тапсырма · Жұптық жұмыс', title: '«Сөйлем шеберханасы»', sub: 'Ажырат та, түрлендір!', who: ['1-оқушы', '2-оқушы'],
  body: `<div class="box"><h2><i>✎</i>Тапсырма</h2><p>Сөйлемдерді оқып, <b>мағыналық түрін</b> анықтаңдар. Қарсылықты салалас <u>емес</u> сөйлемдерді қарсылықты салаласқа <b>түрлендіріңдер</b>. Тірек жалғаулықтар: <span class="cj">бірақ</span><span class="cj">алайда</span><span class="cj">дегенмен</span><span class="cj">әйтсе де</span><span class="cj">сонда да</span></p>
<table><tr><th style="width:44%">Сөйлем</th><th style="width:19%">Түрі</th><th>Түрлендірілген нұсқа</th></tr>${P.map((s, j) => `<tr><td><b>${j + 1}.</b> ${s}</td><td class="w" style="height:54px"></td><td class="w"></td></tr>`).join('')}</table>
<p class="tip">Есте сақта: қарсылықты жалғаулықтың алдынан үтір қойылады. «-са да, -се да» — сабақтас сөйлемнің белгісі!</p></div>
${desc([['Салалас құрмаластың мағыналық түрлерін ажыратады', 1], ['Сөйлемдерді қарсылықты салаласқа түрлендіреді, үтірді дұрыс қояды', 1]], 2)}
<div class="box" style="--c1:#ffb300;--c3:#8a5a00"><h2><i>★</i>Өзара бағалау: «Екі жұлдыз, бір тілек»</h2><div class="cols"><div><b>★</b>${lines(1)}<b>★</b>${lines(1)}</div><div><b>Тілек:</b>${lines(2)}</div></div></div>
<div class="adal">${coin}<div><b>«Адал азамат» сәті · Отаншылдық.</b> Төрехан шетелде оқыды, алайда туған жерін бір сәт те ұмытпады. Білімді Отанға қызметке жұмсау неге маңызды?</div></div>`
});

/* ---------- ЖЕКЕ ---------- */
const jPage = page({
  c: ['#ff8a5b', '#f05a3a', '#b23a20'], b: ['#ffdccd', '#fff3d6'], kids: [{ shirt: '#19b394', girl: true, hair: '#2a170c' }], pt: 3,
  kicker: '4-тапсырма · Жеке жұмыс · Оқулық, 8-тапсырма (52-бет)', title: '«Менің пікірім»', sub: '18 жас және қазақ танымы', who: ['Аты-жөні', 'Күні'],
  body: `<div class="box"><p style="font-size:13.5px">Конвенцияның 1-бабында <b>«18 жасқа толмаған әрбір адамды бала деп санау шарт»</b> делінген. Қазақ танымында бала деп неше жасқа дейінгілерді айтады? Ойыңды <b>қарсылықты салалас сөйлеммен</b> жеткіз.</p></div>
<div class="cols"><div class="box"><h2><i>1</i>Менің болжамым</h2><p>Қазақ танымында бала деп неше жасқа дейінгілерді айтады деп ойлайсың?</p>${lines(3)}</div>
<div class="box"><h2><i>2</i>Түпнұсқамен салыстыр</h2><p>Конвенция мәтіні (51-бет) не дейді? Қай жері сәйкес, қай жері өзгеше?</p>${lines(3)}</div></div>
<div class="box"><h2><i>3</i>Менің пікірім · 5–6 сөйлем</h2><p>Кемінде <b>3 сөйлем</b> — қарсылықты салалас, жалғаулықтары <b>әр түрлі</b> болсын. Жалғаулықтардың астын сыз. Тірек: <span class="cj">бірақ</span><span class="cj">алайда</span><span class="cj">дегенмен</span><span class="cj">әйтсе де</span><span class="cj">сонда да</span></p>${lines(8)}
<p class="tip">Көмек: «Он үште отау иесі» (мақал) · «Ата-ана үшін бала әрқашан бала» · 18 жас — кәмелеттік жас.</p></div>
${desc([['Сұраққа болжаммен жауап беріп, түпнұсқамен салыстырады', 1], ['Кемінде 3 қарсылықты салалас құрмалас сөйлем құрастырады', 1], ['Әр түрлі жалғаулық қолданады, үтірді дұрыс қояды', 1]], 3)}
<div class="adal">${coin}<div><b>«Адал азамат» сәті · Жауапкершілік.</b> Он сегізге толмасаң да, сөзіңе жауап бере аласың: адал азамат жасына қарамай уәдесінде тұрады.</div></div>`
});

const files = { toptyq: doc('Топтық жұмыс парағы', gPages), juptyq: doc('Жұптық жұмыс парағы', [pPage]), jeke: doc('Жеке жұмыс парағы', [jPage]), barlygy: doc('Жұмыс парақтары — барлығы', [...gPages, pPage, jPage]) };
fs.mkdirSync(path.join(ROOT, 'parak'), { recursive: true }); fs.mkdirSync(path.join(ROOT, 'pdf'), { recursive: true });
for (const [k, v] of Object.entries(files)) fs.writeFileSync(path.join(ROOT, 'parak', k + '.html'), v);
(async () => {
  const { chromium } = require('playwright'); const b = await chromium.launch(); const p = await b.newPage();
  for (const k of Object.keys(files)) {
    await p.goto('file://' + path.join(ROOT, 'parak', k + '.html')); await p.waitForTimeout(400);
    await p.pdf({ path: path.join(ROOT, 'pdf', k + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
    const ov = await p.evaluate(() => [...document.querySelectorAll('.pg')].map(pg => { const ft = pg.querySelector('.ft').getBoundingClientRect().top; const last = [...pg.children].filter(c => !c.matches('.ft,.orn,.blob')).pop().getBoundingClientRect().bottom; return Math.round(ft - last) }));
    console.log(k, 'бос орын (px):', ov.join(','));
  }
  await b.close();
})();
