/* «Жылдың төрт мезгілі» — электронды кітап-сабақ. Робот Мезгілбек жүргізеді. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const {ic, R} = ART;
const REC = /[?&]rec=1/.test(location.search);
if (REC) document.documentElement.classList.add('rec');
let seed = 20261113;
const rng = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rand = () => REC ? rng() : Math.random();

const KIDS = ['Амир', 'Вера', 'Родион', 'Вероника', 'Артём', 'Джонатан', 'Сергей', 'София', 'Аделина', 'Константин', 'Кира', 'Алиса', 'Ульяна'];
const PAIRS = [['Амир', 'Вера'], ['Родион', 'Вероника'], ['Артём', 'Джонатан'], ['Сергей', 'София'], ['Аделина', 'Константин'], ['Кира', 'Алиса', 'Ульяна']];
const GN = ['Күншуақ', 'Ақшақар'];
const SCOL = {winter: '#b6a2ea', spring: '#ff8fbf', summer: '#ffc21c', autumn: '#f48a26', all: '#e8553e'};
const BADGE = {winter: 'snow', spring: 'flower', summer: 'sun', autumn: 'leaf', all: 'star'};

/* ---------- күй (журнал балдары сақталады) ---------- */
const KEY = 'mezgil-zhurnal-v1';
let ST = {scores: {}, groups: {}, mood: [0, 0, 0, 0], tree: [], refl: [0, 0, 0]};
const save = () => { if (REC) return; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} };

/* ---------- масштаб ---------- */
const stage = $('#stage');
const fit = () => stage.style.setProperty('--s', Math.min(innerWidth / 1280, innerHeight / 720));
addEventListener('resize', fit); fit();

/* ---------- мезгіл фоны ---------- */
let SEASON = null;
function setSeason(s) {
  if (s === SEASON) return; SEASON = s;
  stage.dataset.season = s; document.body.dataset.season = s;
  $$('.scene').forEach(e => e.classList.toggle('on', e.dataset.s === s));
  const P = ART.PART[s];
  $('#fx').innerHTML = R(22, i => {
    const x = (i * 59.3) % 1280, w = 14 + (i * 7) % 18, t = 9 + (i * 13) % 8, dl = -((i * 3.7) % t), dx = ((i * 41) % 160) - 80, r = ((i * 97) % 540) - 270;
    return `<i style="--x:${x.toFixed(0)}px;--w:${w}px;--t:${t}s;--dl:${dl.toFixed(2)}s;--dx:${dx}px;--r:${r}deg;background-image:${P[i % P.length]}"></i>`;
  });
  const b = $('#badge'); if (b) b.setAttribute('href', '#i-' + BADGE[s]);
}

/* ---------- көмекші HTML ---------- */
const H = (small, title) => `<div class="h rise"><small>${small}</small>${title}</div>`;
const hide = (id, html, cls = '', st = '') => `<div id="${id}" class="hide ${cls}" style="${st}">${html}</div>`;
const bookref = t => `<div class="bookref">${ic('book')}${t}</div>`;
const adal = (id, html, hidden = true) => `<div id="${id}" class="adal ${hidden ? 'hide' : ''}">${ic('adal')}<div>${html}</div></div>`;
const QT = [['ne', 'Не?', 'заттың аты'], ['qa', 'Қандай?', 'заттың сыны'], ['sa', 'Неше?', 'заттың саны'], ['is', 'Не істейді?', 'іс-қимыл'], ['ko', 'Көмекші сөз', 'байланыстырады']];
const timer = t => `<svg class="timer" viewBox="0 0 84 84"><circle cx="42" cy="42" r="38" fill="#fff"/><circle class="r" cx="42" cy="42" r="36" fill="none" stroke="#e8553e" stroke-width="8" stroke-linecap="round" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle" font-weight="900" font-size="17" font-family="Nunito" fill="#3a2c25">${t}</text></svg>`;

/* ---------- бөлімдер ---------- */
const S = (say, marks) => ({say, marks}), W = (wait, hold) => ({wait, hold}), A = (act, arg) => ({act, arg});

const wheelSVG = () => {
  const n = KIDS.length, a = 360 / n, cols = ['#ffd56a', '#ffb3cd', '#c9f08a', '#ffc58a', '#e6ddf8'];
  const p = (ang, r) => { const t = (ang - 90) * Math.PI / 180; return [(200 + r * Math.cos(t)).toFixed(1), (200 + r * Math.sin(t)).toFixed(1)]; };
  let s = '';
  KIDS.forEach((k, i) => {
    const [x0, y0] = p((i - .5) * a, 190), [x1, y1] = p((i + .5) * a, 190), [tx, ty] = p(i * a, 128);
    s += `<path d="M200 200 L${x0} ${y0} A190 190 0 0 1 ${x1} ${y1}Z" fill="${cols[i % 5]}" stroke="#fff" stroke-width="3"/>`;
    s += `<text x="${tx}" y="${ty}" transform="rotate(${(i * a - 90).toFixed(1)} ${tx} ${ty})" text-anchor="middle" dominant-baseline="middle" font-family="Nunito" font-weight="900" font-size="17" fill="#3a2c25">${k}</text>`;
  });
  return `<svg id="wheel" viewBox="0 0 400 400"><circle cx="200" cy="200" r="198" fill="#e8553e"/>${s}<circle cx="200" cy="200" r="74" fill="#fff"/></svg>`;
};

const fcard = (k, word, ru, icon, extra = '') => `<div class="fc" id="fc${k}"><div class="in2"><div class="a"></div><div class="b">${icon}<b>${word}</b>${extra}<small>${ru}</small></div></div></div>`;
const MONTHS = [['Қыс', 'm-wi', '#7f52e0', 'желтоқсан, қаңтар, ақпан'], ['Көктем', 'm-sp', '#e0447a', 'наурыз, сәуір, мамыр'], ['Жаз', 'm-su', '#c78400', 'маусым, шілде, тамыз'], ['Күз', 'm-au', '#d65f10', 'қыркүйек, қазан, қараша']];
const GW = [
  {n: 'Күншуақ', icon: 'sun', task: 'Көктем мен жаз туралы сөздерді сұрақтарына қарай себеттерге сал. Өз мезгілің туралы 2 сөйлем құра.', words: ['гүл', 'жылы', 'шомылады', 'күн', 'үш', 'жасыл', 'гүлдейді'], b: [['гүл', 'күн'], ['жылы', 'жасыл'], ['үш'], ['гүлдейді', 'шомылады']]},
  {n: 'Ақшақар', icon: 'snow', task: 'Күз бен қыс туралы сөздерді сұрақтарына қарай себеттерге сал. Өз мезгілің туралы 2 сөйлем құра.', words: ['қар', 'суық', 'түседі', 'жапырақ', 'үш', 'сары', 'жауады'], b: [['қар', 'жапырақ'], ['суық', 'сары'], ['үш'], ['жауады', 'түседі']]}
];
const groupPage = (g, k) => `<div id="gp${k + 1}" style="border-radius:16px;padding:2px">
  <div class="h rise" style="display:flex;align-items:center;gap:10px">${ic(g.icon, 'ic" style="width:56px;height:56px')}<div><small>2-тапсырма · Топтық жұмыс</small>«${g.n}» тобы</div></div>
  <p class="task">${g.task}</p>
  <div class="words">${g.words.map(w => `<span class="chip">${w}</span>`).join('')}</div>
  <div class="bks">${QT.slice(0, 4).map(([c, q], j) => `<div class="bk b${j + 1}"><div class="wv ${c}"></div><div class="lb ${c}">${q}</div>${g.b[j].map(w => `<span class="chip hide">${w}</span>`).join('')}</div>`).join('')}</div>
  <p class="task" style="margin-top:10px">Сөйлем: ____________________________</p></div>`;
const PUZ = [['snow', 'Қыс', ['қар', 'Қыста', 'жауады', 'ақ'], 'Қыста ақ қар <u>жауады</u>.'], ['flower', 'Көктем', ['гүлдер', 'ашылады', 'Көктемде', 'әдемі'], 'Көктемде әдемі гүлдер <u>ашылады</u>.'], ['sun', 'Жаз', ['ыстық', 'Жазда', 'болады', 'күн'], 'Жазда күн ыстық <u>болады</u>.'], ['leaf', 'Күз', ['түседі', 'сары', 'Күзде', 'жапырақтар'], 'Күзде сары жапырақтар <u>түседі</u>.']];
const IND = [['Қыс', ''], ['келді.', ''], ['Ақ', 'qa'], ['қар', 'ne'], ['жауады.', 'is'], ['Бір', ''], ['жылда', ''], ['төрт', 'sa'], ['мезгіл', ''], ['бар.', ''], ['Қыстан', ''], ['кейін', 'ko'], ['көктем', ''], ['келеді.', '']];
const INDANS = ['қар', 'ақ', 'төрт', 'жауады', 'кейін'];
const GAME = [['Қар', 0], ['Ыстық', 1], ['Он екі', 2], ['Гүлдейді', 3], ['Және', 4], ['Жасыл', 1]];
const LEAFC = ['#2a9d5c', '#ee8420', '#e0447a', '#7f52e0', '#2f9e98', '#ee8420'];
const TSLOT = [[150, 200], [300, 190], [225, 120], [100, 260], [360, 260], [190, 260], [270, 290], [235, 200], [160, 140], [310, 130], [130, 320], [330, 330], [235, 60]];

const SEC = [
 { season: 'all', stage: 'Сабақтың басы', name: 'Сабақ паспорты',
   L: () => `${H('Электронды кітап', 'Мазмұны')}<ul class="toc">${SEC.map((s, k) => k ? `<li class="rise" data-go="${k}" style="--d:${(k * .04).toFixed(2)}s"><i style="background:${SCOL[s.season]}"></i><span>${s.name}</span><em>${k * 2 + 2}</em></li>` : '').join('')}</ul>`,
   R: () => `${H('Сабақ паспорты', 'Жылдың төрт мезгілі')}
     <div class="card rise" style="--d:.2s;font-size:16.5px;line-height:1.4">
      <div><b>Пән:</b> Қазақ тілі (орыс тілінде оқытатын сынып)</div><div><b>Сынып:</b> 3 · <b>Оқушы саны:</b> 13</div>
      <div><b>Бөлім:</b> 3. Уақыт · <b>Күні:</b> 13.11.2026</div>
      <div style="margin-top:6px"><b>Оқу мақсаты:</b> 3.5.1.1* мұғалімнің қолдауымен заттың атын/сынын/санын/іс-қимылын білдіретін сөздер мен көмекші сөздердің мағынасын ажырату, ауызша/жазбаша тілде қолдану.</div></div>
     <div class="card rise row" style="--d:.4s;margin-top:12px;background:#fff1cf">${ic('star', 'ic" style="width:60px;height:60px')}<div style="font-weight:800;font-size:16.5px;line-height:1.3">Сабақты сандық жүргізуші — <b style="color:#e8553e">робот Мезгілбек</b> (ЖИ-аватар) өткізеді. Сценарий мен әдістемені мұғалім әзірледі.</div></div>`,
   steps: [W(1.2), A('robotIn'), W(.9), A('robot', 'wave'), S('c00'), S('c01'), A('openCover'), W(1.9), A('coverGone'), A('robot', 'point'), A('hl', '.toc li'), W(2.2)] },

 { season: 'spring', stage: 'Сабақтың басы', name: 'Ұйымдастыру. Психологиялық ахуал',
   L: () => `${H('Психологиялық ахуал', 'Шаттық шеңбері')}<div class="rise" style="--d:.2s">${ART.kidsRing()}</div>
     ${hide('poem', 'Арайлап таң атты,<br>Алтын күн де жарқырады.<br>Сәлем, досым! Сәлем, күн!<br>Сабақ бастаймыз бүгін!', 'poem')}`,
   R: () => `${H('Сенің көңіл-күйің қандай?', 'Көңіл-күй мезгілі')}
     <div class="moods">${[['m-su', 'sun', 'Жаз', 'өте жақсы'], ['m-sp', 'flower', 'Көктем', 'жақсы'], ['m-au', 'leaf', 'Күз', 'орташа'], ['m-wi', 'snow', 'Қыс', 'көңілсіз']].map(([c, i, n, t], k) =>
       `<button type="button" class="mood ${c} rise" id="m${k + 1}" data-mood="${k}" style="--d:${(.2 + k * .12).toFixed(2)}s">${ic(i)}${n}<small>${t}</small><b class="live">${ST.mood[k] || 0}</b></button>`).join('')}</div>
     <p class="t live" style="font-size:15px;color:#8a6a55">Түймені басып, оқушылардың таңдауын санаңыз.</p>`,
   steps: [A('robot', 'wave'), S('c10'), A('show', '#poem'), S('c11'), A('robot', 'cheer'), W(.4),
     S('c12', [['Жаз', 'hl', '#m1'], ['Көктем', 'hl', '#m2'], ['Күз', 'hl', '#m3'], ['Қыс', 'hl', '#m4']]), W(3, 1), S('c13'), W(.5)] },

 { season: 'autumn', stage: 'Сабақтың басы', name: '1-тапсырма. Үй жұмысын өзектендіру', pts: '1 балл', book: '92-бет, 8-тапсырма',
   L: () => `${H('1-тапсырма · Үй жұмысын өзектендіру', '«Сиқырлы микрофон»')}
     <div class="rise" style="--d:.15s">${bookref('92-бет, 8-тапсырма: бос уақыт туралы сұхбат')}</div>
     <p class="t rise" style="--d:.25s">Микрофон кімге тоқтаса, сол оқушы сұраққа <b>толық сөйлеммен</b> жауап береді.</p>
     ${hide('q2', `<svg viewBox="0 0 100 130" style="width:40px;height:52px;flex:none"><use href="#i-mic"/></svg><b style="font-size:21px">Сен бос уақытыңда не істейсің?</b>`, 'card row')}
     ${hide('ex2', '<p class="t" style="margin:4px 0">— Мен бос уақытымда кітап оқимын.</p><p class="t" style="margin:4px 0">— Мен бос уақытымда спортзалға барамын.</p>', '', 'margin:8px 0 0 6px')}
     ${hide('d2', '<table class="desc"><tr><th>Дескриптор</th><th>Балл</th></tr><tr><td>Бос уақыты туралы сұраққа толық сөйлеммен жауап береді</td><td>1 балл</td></tr></table>', '', 'margin-top:6px')}`,
   R: () => `<div id="wheelBox" class="rise" style="--d:.2s">${wheelSVG()}<svg id="micp" viewBox="0 0 100 130"><use href="#i-mic"/></svg><div id="pickName">?</div></div>
     <div style="text-align:center;margin-top:16px"><button class="btn live" id="spinBtn" type="button">Айналдыру</button></div>`,
   steps: [S('c20'), S('c21'), A('robot', 'point'), A('spin', 'Вероника'), W(3.4), A('pick'), S('c22', [['Сұрақ', 'show', '#q2']]), S('c23', [['Мысалы', 'show', '#ex2']]), W(4, 1),
     S('c24', [['Жарайсың', 'show', '#d2']]), A('spin', 'Константин'), W(3.4), A('pick'), S('c25'), W(4, 1)] },

 { season: 'winter', stage: 'Сабақтың басы', name: 'Тақырып пен мақсат',
   L: () => `${H('Болжау', 'Тыңда да, ойлан!')}<div class="rise" style="--d:.15s">${ART.nightScene()}</div>
     ${hide('s3', '<p class="t" style="font-size:22px;font-weight:900;margin:10px 0 4px">Қыста түн ұзақ болады.<br>Қыста күн қысқа болады.</p>')}
     <div class="bar hide" style="width:92%;background:#5b4a9e">Түн — ұзақ</div><div class="bar hide" style="width:42%;background:#f2a93b">Күн — қысқа</div>`,
   R: () => `${H('Бүгінгі сабақтың тақырыбы', '')}
     ${hide('tp', `<div style="display:flex;align-items:center;gap:14px">${ART.SEAL.replace('class="seal"', 'style="width:120px;height:120px;flex:none"')}<div style="font-size:44px;font-weight:900;line-height:1.02;color:#e8553e">Жылдың төрт мезгілі</div></div>`)}
     ${hide('gl', '<div class="card" style="margin-top:14px;font-size:17.5px;line-height:1.35"><b style="color:#e8553e">Мақсат (3.5.1.1*):</b> заттың атын, сынын, санын, іс-қимылын білдіретін сөздер мен көмекші сөздерді ажыратамыз; оларды ауызша және жазбаша қолданамыз.</div>')}
     ${hide('tags3', `<div class="row" style="flex-wrap:wrap;margin-top:14px">${QT.map(([c, q]) => `<span class="tagq ${c}">${q}</span>`).join('')}</div>`)}`,
   steps: [S('c30', [['Қыста', 'show', '#s3'], ['Бұл қай', 'show', '.bar']]), W(2.5, 1), S('c31', [['Бүгінгі', 'show', '#tp']]), A('robot', 'point'), S('c32', [['Сабақтың', 'show', '#gl'], ['Оларды', 'show', '#tags3']]), W(.8)] },

 { season: 'spring', stage: 'Сабақтың ортасы', name: 'Жаңа сөздер', book: '93-бет',
   X: () => `<div style="position:absolute;left:30px;top:24px;width:440px">${H('93-бет · Тыңда, қайтала', 'Жаңа сөздер')}
       <div style="display:grid;gap:10px;margin-top:8px">${fcard(1, 'жыл', 'год', ic('star'))}${fcard(2, 'төрт мезгіл', 'четыре времени года', `<span>${ic('snow', 'ic" style="width:30px;height:30px')}${ic('flower', 'ic" style="width:30px;height:30px')}${ic('sun', 'ic" style="width:30px;height:30px')}${ic('leaf', 'ic" style="width:30px;height:30px')}</span>`)}${fcard(3, 'тәулік', 'сутки', `<span>${ic('sun', 'ic" style="width:34px;height:34px')}<svg class="ic" viewBox="0 0 100 100" style="width:34px;height:34px"><circle cx="50" cy="50" r="40" fill="#fff3c4"/><circle cx="66" cy="38" r="36" fill="#fff"/></svg></span>`)}</div>
       ${hide('tl4', '<div class="card" style="margin-top:10px;font-weight:900;font-size:19px;text-align:center">Тәулік = күн + түн = <span style="color:#e0447a">24 сағат</span></div>')}</div>
     <div style="position:absolute;left:536px;top:24px;width:440px">${H('Айтылуына назар аудар', 'Дұрыс айт!')}
       <div class="grid2" style="margin-top:8px;gap:12px">${fcard(4, 'қыс', 'зима', ic('snow'))}${fcard(5, 'көктем', 'весна', ic('flower'), '<small style="color:#e0447a">[көктөм]</small>')}${fcard(6, 'жаз', 'лето', ic('sun'))}${fcard(7, 'күз', 'осень', ic('leaf'))}</div>
       <div class="card rise" style="--d:.4s;margin-top:14px;font-size:16.5px;font-weight:800">Тыңда → қайтала → карточканы аудар! Орысша аудармасы — төменде.</div></div>`,
   steps: [S('c40'), ...[1, 2, 3, 4, 5, 6, 7].flatMap(k => [A('flipc', k), S('w' + k), W(k < 4 ? 1.5 : 1.4)]), S('c41', [['Тәулік', 'show', '#tl4']]), W(.6)] },

 { season: 'all', stage: 'Сабақтың ортасы', name: '«Жыл ата» аңызы', book: '93-бет, 95-бет (4-тапсырма)',
   L: () => `${H('Аңыз · 95-бет, 4-тапсырма', 'Жыл ата')}<div class="rise" style="--d:.15s">${ART.jylAta()}</div>`,
   R: () => `${hide('st5', '<p class="t" style="font-size:20px;font-weight:700;margin-top:0">Ертеде Жыл ата өмір сүріпті. Оның <b style="color:#d65f10">Күз</b>, <b style="color:#7f52e0">Қыс</b> деген екі ұлы, <b style="color:#e0447a">Көктем</b>, <b style="color:#c78400">Жаз</b> деген екі қызы болыпты.</p>')}
     ${hide('mo5', `<div class="months">${MONTHS.map(([n, c, col, m]) => `<div class="ms ${c}"><b style="color:${col}">${n}</b>${m}</div>`).join('')}</div><div style="text-align:center;margin:12px 0"><span class="chip" style="font-size:22px">12 ай : 4 мезгіл = <b style="color:#e0447a">&nbsp;3 ай</b></span></div>`)}
     ${adal('ad5', 'Жыл ата — <b>әділ</b>! Біз де жұмысты әділ бөлеміз, бір-бірімізге көмектесеміз.')}`,
   steps: [S('c50', [['Ертеде', 'show', '#st5']]), S('c51', [['12', 'show', '#mo5']]), A('robot', 'cheer'), S('c52', [['Жыл', 'show', '#ad5']]), W(.6)] },

 { season: 'summer', stage: 'Сабақтың ортасы', name: 'Сөздердің мағынасы',
   X: () => `<div style="position:absolute;left:30px;top:22px;right:30px">${H('Сұрағына қарай ажырат', 'Сөз қандай мағына береді?')}
     <div class="jars">${[['ne', 'Не?', 'заттың атын білдіреді', ['қыс', 'қар', 'жапырақ']], ['qa', 'Қандай?', 'заттың сынын білдіреді', ['суық', 'ақ', 'сары']], ['sa', 'Неше?', 'заттың санын білдіреді', ['төрт', 'он екі']], ['is', 'Не істейді?', 'іс-қимылды білдіреді', ['жауады', 'түседі']], ['ko', 'Көмекші сөз', 'сұраққа жауап бермейді, сөздерді байланыстырады', ['кейін', 'және', 'туралы']]].map(([c, q, nm, ws], k) =>
       `<div class="jar ${c} hide" id="j${k + 1}"><div class="q" style="${k === 4 ? 'font-size:21px' : ''}">${q}</div><div class="nm">${nm}</div>${ws.map(w => `<div class="w">${w}</div>`).join('')}</div>`).join('')}</div></div>`,
   steps: [S('c60'), A('show', '#j1'), S('c61'), A('show', '#j2'), S('c62'), A('show', '#j3'), S('c63'), A('show', '#j4'), S('c64'), A('show', '#j5'), S('c65'), W(1)] },

 { season: 'autumn', stage: 'Сабақтың ортасы', name: 'Кітаппен жұмыс: 94-бет', book: '94-бет, 2-тапсырма',
   L: () => `${H('Кітаппен жұмыс', '94-бет, 2-тапсырма')}<div class="rise" style="--d:.15s">${bookref('Мәтінді оқы. Кестені толтыр.')}</div>
     ${[['b1', 1, 'Әлібек, бір жылда неше мезгіл бар?'], ['b2', 0, 'Бір жылда төрт мезгіл бар: қыс, көктем, жаз, күз.'], ['b3', 1, 'Ал бір жылда неше ай бар?'], ['b4', 0, 'Бір жылда он екі ай бар.'], ['b5', 0, 'Әнел, бір жылда неше тәулік бар?'], ['b6', 1, 'Бір жылда үш жүз алпыс бес (365) тәулік бар.']].map(([id, g, t]) =>
       `<div class="say ${g ? '' : 'r'} hide" id="${id}">${ART.avatar(!!g)}<p><b style="color:${g ? '#e0447a' : '#2a9d5c'}">${g ? 'Әнел' : 'Әлібек'}:</b> ${t}</p></div>`).join('')}`,
   R: () => `${H('Кестені толтыр', 'Бір жылда...')}
     <table class="yr rise" style="--d:.2s"><tr><td colspan="3" style="background:#fff1cf">Бір жылда</td></tr><tr><td>тәулік</td><td>ай</td><td>мезгіл</td></tr><tr><td class="v" id="v1"></td><td class="v" id="v2"></td><td class="v" id="v3"></td></tr><tr><td colspan="3" style="background:#fff1cf">бар</td></tr></table>
     ${hide('in7', '<div class="card row" style="margin-top:6px"><span class="tagq sa" style="font-size:20px;flex:none;white-space:nowrap">Неше?</span><div style="font-weight:800;font-size:17.5px;line-height:1.3">4, 12, 365 — «Неше?» деген сұраққа жауап береді. Олар <b style="color:#e0447a">заттың санын</b> білдіреді.</div></div>')}`,
   steps: [S('c70'), S('c71', [['—', 'show', '#b1'], ['Бір жылда төрт', 'show', '#b2']]), A('fill', ['#v3', '4']), S('c72', [['—', 'show', '#b3'], ['Бір жылда он', 'show', '#b4']]), A('fill', ['#v2', '12']),
     S('c73', [['—', 'show', '#b5'], ['Бір жылда үш', 'show', '#b6']]), A('fill', ['#v1', '365']), S('c74', [['Кестені', 'hl', 'table.yr'], ['Төрт', 'show', '#in7']]), W(.5)] },

 { season: 'winter', stage: 'Сабақтың ортасы', name: 'Кітаппен жұмыс: 95-бет', book: '95-бет, 5-тапсырма',
   L: () => `${H('Кітаппен жұмыс', '95-бет, 5-тапсырма')}<div class="rise" style="--d:.15s">${bookref('Жыл маусымдарын ата. Сәйкестендір.')}</div>
     <div class="cyc rise" style="--d:.3s;margin-top:16px"><svg viewBox="0 0 300 300" style="position:absolute;inset:0"><defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#e8553e"/></marker></defs>
       ${[[60, 245, 150, 240], [240, 155, 240, 60], [150, 60, 60, 60], [60, 60, 60, 155]].map((_, k) => '').join('')}
       <path d="M215 70 A120 120 0 0 1 230 215" stroke="#e8553e" stroke-width="5" fill="none" marker-end="url(#ar)"/><path d="M215 235 A120 120 0 0 1 70 230" stroke="#e8553e" stroke-width="5" fill="none" marker-end="url(#ar)"/>
       <path d="M62 222 A120 120 0 0 1 70 70" stroke="#e8553e" stroke-width="5" fill="none" marker-end="url(#ar)"/><path d="M85 62 A120 120 0 0 1 225 72" stroke="#e8553e" stroke-width="5" fill="none" marker-end="url(#ar)"/></svg>
       ${[['cs1', 'snow', 'Қыс', 'm-wi', 98, -6], ['cs2', 'flower', 'Көктем', 'm-sp', 202, 98], ['cs3', 'sun', 'Жаз', 'm-su', 98, 202], ['cs4', 'leaf', 'Күз', 'm-au', -6, 98]].map(([id, i, n, c, x, y], k) =>
         `<div class="s ${c} ${k ? 'hide' : ''}" id="${id}" style="left:${x}px;top:${y}px">${ic(i)}${n}</div>`).join('')}</div>`,
   R: () => `${H('Сөйлемді толықтыр', 'Қай мезгіл келеді?')}
     ${['Қыстан <u>кейін</u> көктем мезгілі болады.', 'Көктемнен <u>кейін</u> жаз мезгілі болады.', 'Жаздан <u>кейін</u> күз мезгілі болады.', 'Күзден <u>кейін</u> қыс мезгілі болады.'].map((t, k) => hide('sn' + (k + 1), t, 'sent')).join('')}
     ${hide('ke', '<div class="card row" style="margin-top:12px"><span class="tagq ko" style="font-size:18px">Көмекші сөз</span><div style="font-weight:800;font-size:17.5px">«Кейін» — мезгілдердің ретін көрсетеді.</div></div>')}`,
   steps: [S('c75'), ...[1, 2, 3, 4].flatMap(k => [A('show', '#sn' + k), A('show', '#cs' + (k % 4 + 1)), A('hl', '#cs' + (k % 4 + 1)), S('s' + k), W(.5)]), S('c76', [['«Кейін»', 'show', '#ke'], ['көмекші', 'hl', '.sent u']]), W(.6)] },

 { season: 'spring', stage: 'Сабақтың ортасы', name: 'Топқа бөлу генераторы',
   X: () => `<div class="h rise" style="position:absolute;left:30px;right:30px;top:18px;text-align:center"><small>Топқа бөлу генераторы</small>Кім қай топта?</div>
     <div class="grp g1" style="left:30px"><h3>${ic('sun')}«Күншуақ»</h3></div><div class="grp g2" style="left:536px"><h3>${ic('snow')}«Ақшақар»</h3></div>
     <div id="gen">${KIDS.map((n, i) => `<div class="nc" id="nc${i}" style="--x:${428 + ((i * 37) % 21) - 10}px;--y:${290 + ((i * 53) % 17) - 8}px;--r:${((i * 29) % 25) - 12}deg">${n}</div>`).join('')}</div>
     <button class="btn live" id="genBtn" type="button" style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%)">Топқа бөлу</button>`,
   init: () => { if (!REC && ST.groupOrder) placeGroups(ST.groupOrder, false); },
   steps: [S('c80'), A('robot', 'point'), A('gen'), W(4.4), S('c81', [['Бірінші', 'hl', '.g1 h3'], ['Екінші', 'hl', '.g2 h3']]), A('robot', 'cheer'), W(1)] },

 { season: 'summer', stage: 'Сабақтың ортасы', name: '2-тапсырма. Топтық жұмыс', pts: 'Бағаланбайды', pg: 1,
   L: () => groupPage(GW[0], 0),
   R: () => groupPage(GW[1], 1) + `<div style="position:absolute;right:20px;top:18px">${timer('5 мин')}</div>`,
   X: () => hide('dsc9', `<div class="card" style="width:640px;font-size:17px;line-height:1.3;padding:16px 20px;box-shadow:0 20px 40px rgba(0,0,0,.25)">
       <div class="row" style="justify-content:space-between"><b style="font-size:22px">Дескриптор <span style="color:#8b7d6b;font-size:16px">(топтық жұмыс бағаланбайды)</span></b>${ic('thumb', 'ic" style="width:54px;height:54px')}</div>
       <ul style="margin:8px 0 0;padding-left:22px;font-weight:700">${['заттың атын білдіретін сөздерді табады;', 'заттың сынын білдіретін сөздерді табады;', 'заттың санын білдіретін сөзді табады;', 'іс-қимылды білдіретін сөздерді табады;', 'мезгіл туралы 2 сөйлем құрап, топ атынан айтады.'].map(t => `<li>${t}</li>`).join('')}</ul>
       <div style="margin-top:8px;font-weight:800;color:#e8553e">Топтар бір-бірін «бас бармақпен» бағалайды.</div></div>`, '', 'position:absolute;left:183px;top:120px'),
   steps: [S('c90'), S('c91', [['«Күншуақ»', 'on', '#gp1'], ['«Ақшақар» тобы', 'on', '#gp2']]), A('off', '.on-hl'), S('c92'), A('timer'), W(5, 1), A('add', ['.words .chip', 'used']),
     S('c93', [['гүл', 'show', '#gp1 .b1 .chip'], ['Жылы', 'show', '#gp1 .b2 .chip'], ['Үш', 'show', '#gp1 .b3 .chip'], ['Гүлдейді', 'show', '#gp1 .b4 .chip']]),
     S('c94', [['қар', 'show', '#gp2 .b1 .chip'], ['Суық', 'show', '#gp2 .b2 .chip'], ['Үш', 'show', '#gp2 .b3 .chip'], ['Жауады', 'show', '#gp2 .b4 .chip']]),
     A('show', '#dsc9'), S('c95'), A('robot', 'cheer'), W(.8)] },

 { season: 'all', stage: 'Сабақтың ортасы', name: 'Сергіту сәті',
   X: () => `<div style="position:absolute;left:30px;right:30px;top:22px">${H('Менімен бірге қимылда!', 'Сергіту сәті: «Мезгіл қимылдары»')}
     <div class="moves">${[['m-wi', 'snow', 'Қыс келді', 'алақанымызды үйкейміз'], ['m-sp', 'flower', 'Көктем келді', 'гүлдей ашыламыз'], ['m-su', 'sun', 'Жаз келді', 'суда жүземіз'], ['m-au', 'leaf', 'Күз келді', 'жапырақтай айналамыз']].map(([c, i, n, t], k) =>
       `<div class="mv ${c} rise" style="--d:${(.15 + k * .1).toFixed(2)}s">${ic(i)}${n}<small>— ${t}</small></div>`).join('')}</div></div>`,
   steps: [S('c100'), A('robot', 'hop'), W(.3), A('mv', 0), A('robot', 'rub'), S('c101'), W(1.6), A('mv', 1), A('robot', 'bloom'), S('c102'), W(1.6), A('mv', 2), A('robot', 'swim'), S('c103'), W(1.8), A('mv', 3), A('robot', 'twirl'), S('c104'), W(1.8), A('mv', -1), A('robot', ''), S('c105'), W(.4)] },

 { season: 'autumn', stage: 'Сабақтың ортасы', name: '3-тапсырма. Жұптық жұмыс', pts: '4 балл',
   L: () => `${H('3-тапсырма · Жұптық жұмыс · 4 балл', 'Сөйлем құрастыр')}
     <p class="task rise" style="--d:.15s;font-size:17.5px">Шашылған сөздерден сөйлем құрастыр. Іс-қимылды білдіретін сөздің астын сыз.</p>
     ${hide('ex11', '<div class="card" style="padding:8px 12px"><b style="color:#8a6a55">Үлгі:</b> <span class="tl">күн</span> <span class="tl">бүгін</span> <span class="tl">жылы</span> → <b>Бүгін күн жылы.</b></div>')}
     ${hide('d11', `<table class="desc" style="margin-top:6px"><tr><th>Дескриптор</th><th>Балл</th></tr>${['Қыс', 'Көктем', 'Жаз', 'Күз'].map(n => `<tr><td>${n} туралы сөйлемді дұрыс құрастырады</td><td>1 балл</td></tr>`).join('')}<tr><td style="font-weight:900">Барлығы</td><td>4 балл</td></tr></table>`)}
     <div class="pairs rise" style="--d:.3s">${PAIRS.map(p => `<span>${p.join(' – ')}</span>`).join('')}</div>`,
   R: () => `<div style="position:absolute;right:20px;top:18px">${timer('4 мин')}</div>${H('Жұптар', 'Сөздерді орнына қой')}
     ${PUZ.map(([i, n, ws, ans], k) => `<div class="pz rise" style="--d:${(.15 + k * .1).toFixed(2)}s"><div class="row">${ic(i, 'ic" style="width:34px;height:34px')}<div class="tiles">${ws.map((w, j) => `<span class="tl" style="--r:${(j % 2 ? 2 : -2) * (k % 2 ? 1 : -1)}deg">${w}</span>`).join('')}</div></div>${hide('pa' + (k + 1), `<span class="ans">${ans}</span>`)}</div>`).join('')}`,
   steps: [S('c110'), S('c111', [['Мысалы', 'show', '#ex11']]), S('c112', [['Әр', 'show', '#d11']]), A('timer'), W(5, 1),
     S('c113', [['Қыста', 'show', '#pa1'], ['Көктемде', 'show', '#pa2'], ['Жазда', 'show', '#pa3'], ['Күзде', 'show', '#pa4']]), S('c114'), W(.6)] },

 { season: 'spring', stage: 'Сабақтың ортасы', name: '«Адал азамат» сәті',
   L: () => `${H('«Адал азамат» сәті', 'Жағдаят')}<div class="rise" style="--d:.15s">${ART.parkScene()}</div>`,
   R: () => `${hide('sit', '<div class="card" style="font-size:20px;font-weight:800;line-height:1.35">Көктем келді. Саябақта бір бала гүлдерді жұлып жатыр. <span style="color:#e8553e">Сен не істейсің?</span></div>')}
     ${[['А', 'Үндемей өтіп кетемін.'], ['Ә', 'Мен де гүл жұламын.'], ['Б', 'Баланы сыпайы тоқтатамын.']].map(([l, t], k) => `<button type="button" class="opt hide" id="o${k + 1}" data-opt="${k}" style="width:100%">${`<b>${l}</b>`}${t}</button>`).join('')}
     ${hide('qt', '<p class="t" style="font-size:19px;font-weight:900;color:#2a9d5c;margin:6px 0">«Гүлдерді жұлма, олар бәрімізге қуаныш сыйлайды!»</p>')}
     ${adal('con', '<b>ҚР Конституциясы</b> бойынша әр азамат табиғатты сақтауға міндетті. Адал азамат табиғатқа қамқор!')}`,
   steps: [S('c120'), A('show', '#sit'), S('c121', [['Сен', 'show', '.opt']]), W(3.5, 1), A('add', ['#o3', 'ok']), A('add', ['#o1,#o2', 'no']), S('c122', [['«Гүлдерді', 'show', '#qt']]), A('robot', 'cheer'), S('c123', [['Қазақстан', 'show', '#con']]), W(.6)] },

 { season: 'winter', stage: 'Сабақтың ортасы', name: '4-тапсырма. Жеке жұмыс', pts: '5 балл',
   L: () => `${H('4-тапсырма · Жеке жұмыс · 5 балл', 'Сөзді тап')}
     <p class="task rise" style="--d:.15s;font-size:17.5px">Мәтінді оқы. Әр сұраққа жауап беретін бір сөзді тауып жаз. Көмекші сөзді тап.</p>
     <div class="txt rise" style="--d:.25s">${IND.map(([w, c]) => c ? `<span id="mw${['ne', 'qa', 'sa', 'is', 'ko'].indexOf(c)}" data-c="${c}">${w}</span>` : w).join(' ')}</div>
     <p class="t rise" style="--d:.35s;font-size:15px;color:#8a6a55">Жұмыс парағында А және Ә нұсқалары бар.</p>
     ${adal('ad13', 'Өз бетіңмен, <b>адал</b> орында! Адал еңбек — үлкен жеңіс.')}`,
   R: () => `${H('Жауап парағы', 'Сөздің мағынасы')}
     <div class="boxes rise" style="--d:.2s">${QT.map(([c, q, n], k) => `<div class="bx"><span class="tagq ${c}">${q}<br><small style="font-size:12.5px">${n}</small></span><div class="ln" id="x${k}"></div><b style="color:#e8553e">1 б</b></div>`).join('')}</div>
     <div class="card rise" style="--d:.4s;margin-top:12px;font-weight:800;font-size:16px">Дескриптор: әр сұраққа жауап беретін сөзді табады — 1 балл. <b style="color:#e8553e">Барлығы: 5 балл.</b></div>`,
   steps: [S('c130'), S('c131', [['Жұмысты', 'show', '#ad13']]), W(5, 1), S('c132', [['«Не?»', 'mark', 0], ['«Қандай?»', 'mark', 1], ['«Неше?»', 'mark', 2], ['«Не істейді?»', 'mark', 3], ['Көмекші', 'mark', 4]]), W(.6)] },

 { season: 'autumn', stage: 'Сабақтың соңы', name: '5-тапсырма. Бекіту ойыны', pts: 'Бағаланбайды',
   X: () => `<div class="h rise" style="position:absolute;left:30px;top:20px"><small>5-тапсырма · Бекіту ойыны</small>«Сөз жапырақтары»</div>
     <div class="stars" id="gst" style="left:auto;right:30px;top:30px;text-align:right">${ic('star', 'ic" style="width:34px;height:34px')} <span id="gsc">0</span> / ${GAME.length}</div>
     <svg viewBox="0 0 1006 120" style="position:absolute;left:0;top:-10px;width:1006px;height:120px;pointer-events:none"><g transform="translate(80 0)"><path d="M300 30 Q500 80 720 26" stroke="#8a5a34" stroke-width="12" fill="none" stroke-linecap="round"/>${R(9, i => `<use href="#i-leaf" x="${330 + i * 42}" y="${36 + Math.abs(4 - i) * 3}" width="34" height="34" transform="rotate(${i * 25 - 100} ${347 + i * 42} ${53 + Math.abs(4 - i) * 3})"/>`)}</g></svg>
     <div class="gleaf" id="gleaf" style="opacity:0"><svg viewBox="0 0 100 100"><path id="glp" d="M50 3 C75 18 92 42 84 66 C78 84 62 92 50 97 C38 92 22 84 16 66 C8 42 25 18 50 3Z" fill="#ee8420"/><path d="M50 12 V95" stroke="rgba(0,0,0,.18)" stroke-width="3"/></svg><span id="glw"></span></div>
     ${QT.map(([c, q, n], i) => `<button type="button" class="gb ${c}" data-b="${i}" style="left:${26 + i * 196}px">${q}<small>${n}</small><div class="cnt" id="gc${i}"></div></button>`).join('')}`,
   steps: [S('c140'), ...GAME.flatMap((g, k) => [A('leaf', k), S('g' + (k + 1)), W(2.2, 'game'), A('leafTo', k), S('a' + (k + 1)), W(.3)]), S('c141'), A('conf'), A('robot', 'cheer'), W(1)] },

 { season: 'summer', stage: 'Сабақтың соңы', name: 'Рефлексия',
   L: () => `${H('Рефлексия', 'Мезгіл ағашы')}<div class="rise" style="--d:.15s">${ART.reflTree()}</div>`,
   R: () => `${H('Белгіңді таңда', 'Сабақ саған қалай болды?')}
     <div class="refl">${[['apple', 'Бәрін түсіндім, досыма түсіндіре аламын.'], ['flower', 'Түсіндім, бірақ сұрағым бар.'], ['leafg', 'Маған әлі көмек керек.']].map(([i, t], k) => `<button type="button" class="rf rise" id="rf${k}" data-rf="${i}" style="--d:${(.2 + k * .12).toFixed(2)}s">${ic(i)}<span>${t}</span></button>`).join('')}</div>
     ${hide('ss', '<div class="card" style="margin-top:12px;font-size:17px;font-weight:800;line-height:1.45">Бүгін мен ... білдім.<br>Маған ... ұнады.<br>Мен ... үйрендім.</div>')}
     ${adal('ad15', 'Өзіңді <b>адал</b> бағала! Адалдық — ең басты байлық.')}`,
   init: () => { if (!REC) ST.tree.forEach((t, i) => treeAdd(t, i, true)); },
   steps: [S('c150'), S('c151', [['Алма', 'tree', 'apple'], ['Алма', 'hl', '#rf0'], ['Гүл', 'tree', 'flower'], ['Гүл', 'hl', '#rf1'], ['Жапырақ', 'tree', 'leafg'], ['Жапырақ', 'hl', '#rf2']]), A('show', '#ss'), S('c152', [['Өзіңді', 'show', '#ad15']]), W(1.5)] },

 { season: 'spring', stage: 'Сабақтың соңы', name: 'Үй жұмысы', book: '95-бет, 6-тапсырма',
   L: () => `${H('Үй жұмысы', '95-бет, 6-тапсырма')}
     ${hide('hw1', `${bookref('«Сүйікті мезгіл» тақырыбында зерттеу')}<p class="task" style="font-size:17.5px">3 досыңнан сұра: қай мезгілді жақсы көреді? Неге? Кестені толтыр.</p>
       <table class="desc"><tr><th>Оқушы</th><th>Мезгіл</th><th style="text-align:left">Неге?</th></tr><tr><td>Әлібек</td><td style="color:#c78400">Жаз</td><td style="text-align:left;color:#3a2c25;font-weight:700">Күн жылы болады.</td></tr>${R(3, () => '<tr><td style="height:36px"></td><td></td><td></td></tr>')}</table>
       <p class="task">Қорытынды: Біздің сыныпта көп оқушыға ... мезгілі ұнайды.</p>`)}`,
   R: () => `${hide('hw2', `<div class="h" style="font-size:26px">Сүйікті мезгілім туралы 3 сөйлем жаз</div>
       ${R(3, i => `<div style="height:46px;border-bottom:3px dashed #d7c2a3;font-family:Caveat,cursive;font-size:28px;color:#2b5fa0;padding-left:6px">${i ? '' : 'Мен жазды жақсы көремін.'}</div>`)}
       <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:16px">${[['ne', 'Не? — күн, гүл, қар'], ['qa', 'Қандай? — жылы, ақ'], ['sa', 'Неше? — үш, төрт'], ['is', 'Не істейді? — ойнаймын'], ['ko', 'Көмекші — және, кейін']].map(([c, t]) => `<span class="tagq ${c}" style="font-size:16px">${t}</span>`).join('')}</div>`)}`,
   steps: [S('c160', [['95', 'show', '#hw1'], ['Сүйікті мезгілің', 'show', '#hw2']]), W(1.2)] },

 { season: 'all', stage: 'Сабақтың соңы', name: 'Бағалау. Электронды журнал',
   X: () => `<div style="position:absolute;left:30px;right:30px;top:18px"><div class="row" style="justify-content:space-between">${H('Бағалау парағы · мұғалім толтырады', 'Электронды журнал')}<button class="btn sm live" type="button" data-copy>Нәтижені көшіру</button></div>
     <div class="jbox" style="margin-top:4px">${jHTML()}</div></div>`,
   steps: [S('c170', [['1-тапсырма', 'hl', '.jt th.t1'], ['жұптық', 'hl', '.jt th.t3'], ['жеке', 'hl', '.jt th.t4'], ['Барлығы', 'hl', '.jt th.tt']]), A('robot', 'wave'), S('c171'), A('conf'), W(1.4), A('closeCover'), W(3)] }
];

/* ---------- журнал ---------- */
function jTot(s) { return (s.t1 || 0) + (s.t3 || 0) + (s.t4 || 0); }
function jLvl(s) { if (s.t1 == null && s.t3 == null && s.t4 == null) return ''; const t = jTot(s); return t >= 9 ? '<span class="lvl" style="background:#2a9d5c">жоғары</span>' : t >= 6 ? '<span class="lvl" style="background:#ee8420">орта</span>' : '<span class="lvl" style="background:#e0447a">төмен</span>'; }
const btns = (n, k, max, v) => `<span class="sc">${R(max + 1, i => `<button type="button" data-n="${n}" data-k="${k}" data-v="${i}" class="${v === i ? 'on' : ''}" aria-label="${n}: ${i} балл">${i}</button>`)}</span>`;
function jHTML() {
  return `<table class="jt"><thead><tr><th>№</th><th style="text-align:left">Оқушы</th><th>Топ</th><th class="t1">1-тапс.<br>1 балл</th><th class="t2">2-тапс.<br>топ ✓</th><th class="t3">3-тапс.<br>4 балл</th><th class="t4">4-тапс.<br>5 балл</th><th class="tt">Жиыны<br>10 балл</th><th>Деңгей</th></tr></thead><tbody>${KIDS.map((n, i) => {
    const s = ST.scores[n] || {}, g = ST.groups[n];
    return `<tr><td>${i + 1}</td><td>${n}</td><td>${g ? `<span class="gtag">${g}</span>` : ''}</td><td>${btns(n, 't1', 1, s.t1)}</td><td><button type="button" class="ck ${s.t2 ? 'on' : ''}" data-n="${n}" data-k="t2" aria-label="${n}: топтық жұмыс">✓</button></td><td>${btns(n, 't3', 4, s.t3)}</td><td>${btns(n, 't4', 5, s.t4)}</td><td class="tot">${(s.t1 != null || s.t3 != null || s.t4 != null) ? jTot(s) : ''}</td><td>${jLvl(s)}</td></tr>`;
  }).join('')}</tbody></table>`;
}
const jRefresh = () => { $$('.jbox,#jrBody').forEach(b => b.innerHTML = jHTML()); };
function jText() {
  const head = ['№', 'Оқушы', 'Топ', '1-тапсырма (1)', '2-тапсырма (топ, бағаланбайды)', '3-тапсырма (4)', '4-тапсырма (5)', 'Жиыны (10)', 'Деңгей'];
  const rows = KIDS.map((n, i) => { const s = ST.scores[n] || {}; const has = s.t1 != null || s.t3 != null || s.t4 != null; const t = jTot(s);
    return [i + 1, n, ST.groups[n] || '', s.t1 ?? '', s.t2 ? 'орындады' : '', s.t3 ?? '', s.t4 ?? '', has ? t : '', has ? (t >= 9 ? 'жоғары' : t >= 6 ? 'орта' : 'төмен') : ''].join('\t'); });
  return ['Қазақ тілі, 3-сынып. «Жылдың төрт мезгілі». 13.11.2026', head.join('\t'), ...rows].join('\n');
}
async function jCopy() {
  const t = jText(), m = $('#jrMsg');
  try { await navigator.clipboard.writeText(t); m.textContent = 'Көшірілді! Excel не Word-қа қойыңыз.'; }
  catch (e) { const ta = $('#jrTxt'); ta.style.display = 'block'; ta.value = t; ta.select(); m.textContent = 'Мәтінді белгілеп, Ctrl+C басыңыз.'; }
}

/* ---------- әрекеттер ---------- */
let wheelRot = 0, PICK = '';
function spinTo(name) {
  const n = KIDS.length, a = 360 / n, i = KIDS.indexOf(name), target = -i * a;
  wheelRot += 360 * 4 + ((((target - wheelRot) % 360) + 360) % 360);
  const w = $('#wheel'); if (w) w.style.transform = `rotate(${wheelRot}deg)`;
  const p = $('#pickName'); if (p) p.textContent = '...';
  PICK = name;
}
function placeGroups(order, anim = true) {
  order.forEach((ki, j) => {
    const c = $('#nc' + ki); if (!c) return;
    const g = j < 7 ? 0 : 1, jj = g ? j - 7 : j;
    c.style.setProperty('--x', (g ? 536 : 30) + 22 + (jj % 2) * 205 + 'px');
    c.style.setProperty('--y', 172 + Math.floor(jj / 2) * 58 + 'px');
    c.style.setProperty('--r', '0deg');
    c.style.setProperty('--dl', anim ? (j * .2).toFixed(2) + 's' : '0s');
  });
}
function runGen() {
  const idx = KIDS.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  placeGroups(idx, true);
  if (!REC) { ST.groupOrder = idx; ST.groups = {}; idx.forEach((ki, j) => ST.groups[KIDS[ki]] = GN[j < 7 ? 0 : 1]); save(); jRefresh(); }
}
let gScore = 0;
const gSent = new Set();
function gameLeaf(k) {
  const l = $('#gleaf'); if (!l) return;
  l.style.transition = 'none'; l.style.transform = ''; l.style.opacity = '1';
  $('#glw').textContent = GAME[k][0]; $('#glp').setAttribute('fill', LEAFC[k]);
  l.classList.remove('drop'); void l.offsetWidth; l.classList.add('drop'); l.dataset.k = k;
}
function gameSend(k) {
  if (gSent.has(k)) return; gSent.add(k);
  const l = $('#gleaf'); if (!l) return;
  const b = GAME[k][1], dx = 26 + b * 196 + 85 - 503, dy = 578 - 40 - 75 - 115;
  l.classList.remove('drop'); void l.offsetWidth;
  l.style.transition = 'transform .9s cubic-bezier(.5,0,.4,1), opacity .4s .6s';
  l.style.transform = `translate(${dx}px,${dy}px) scale(.3) rotate(40deg)`; l.style.opacity = '0';
  const c = $('#gc' + b); if (c) { const i = document.createElement('i'); i.className = 'in'; c.appendChild(i); }
  gScore++; const s = $('#gsc'); if (s) s.textContent = gScore;
}
function treeAdd(t, idx, quiet) {
  const g = $('#tslots'); if (!g) return;
  const n = idx ?? g.children.length, [x, y] = TSLOT[n % TSLOT.length];
  g.insertAdjacentHTML('beforeend', `<use class="ti ${quiet ? '' : 'in'}" href="#i-${t}" x="${x - 26}" y="${y - 26}" width="52" height="52"/>`);
}
function markWords(k) {
  const c = ['ne', 'qa', 'sa', 'is', 'ko'][k], e = $('#mw' + k);
  if (e) { e.classList.add('m', c); }
  const x = $('#x' + k); if (x) { x.textContent = INDANS[k]; x.classList.remove('in'); void x.offsetWidth; x.classList.add('in'); }
}
let confN = 0;
function confetti() {
  const d = document.createElement('div'); d.className = 'conf';
  const cols = ['#e8553e', '#ffd23f', '#2a9d5c', '#7f52e0', '#ff8fbf', '#2f9e98'];
  d.innerHTML = R(46, i => `<i style="left:${(i * 97 + confN * 31) % 1280}px;background:${cols[i % 6]};--dl:${((i * .037) % 1).toFixed(2)}s;--dx:${((i * 53) % 200) - 100}px"></i>`);
  confN++; stage.appendChild(d);
}
const GEST = ['wave', 'point', 'cheer', 'rub', 'bloom', 'swim', 'twirl', 'hop'];
const ACT = {
  show: sel => $$(sel).forEach(e => { e.classList.remove('hide'); e.classList.add('in'); }),
  hl: sel => $$(sel).forEach(e => { e.classList.remove('hl'); void e.offsetWidth; e.classList.add('hl'); }),
  on: sel => $$(sel).forEach(e => e.classList.add('on-hl')),
  off: sel => $$(sel).forEach(e => e.classList.remove('on-hl')),
  add: ([sel, c]) => $$(sel).forEach(e => e.classList.add(c)),
  robot: g => { const r = $('#robot'); GEST.forEach(x => r.classList.remove(x)); void r.offsetWidth; if (g) r.classList.add(g); },
  robotIn: () => $('#robot').classList.add('enter'),
  openCover: () => $('#cover').classList.add('open'),
  coverGone: () => $('#cover').classList.add('gone'),
  closeCover: () => { const c = $('#cover'); c.classList.remove('gone'); void c.offsetWidth; c.classList.remove('open'); },
  spin: n => spinTo(n),
  pick: () => { const p = $('#pickName'); if (p) { p.textContent = PICK; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } },
  gen: () => runGen(),
  timer: () => $$('.timer').forEach(t => { t.classList.remove('run'); void t.getBoundingClientRect(); t.classList.add('run'); }),
  mv: k => $$('.mv').forEach((e, i) => e.classList.toggle('act', i === k)),
  leaf: k => gameLeaf(k),
  leafTo: k => gameSend(k),
  tree: t => treeAdd(t),
  conf: () => confetti(),
  fill: ([sel, t]) => { const e = $(sel); if (e) { e.textContent = t; e.classList.remove('in'); void e.offsetWidth; e.classList.add('in'); } },
  flipc: k => { const e = $('#fc' + k); if (e) e.classList.add('flip'); },
  mark: k => markWords(k)
};

/* ---------- бетті салу ---------- */
const Lp = $('#L'), Rp = $('#R');
const X = document.createElement('div'); X.id = 'X'; $('#book').insertBefore(X, $('#leaf'));
$('#robot').innerHTML = ART.ROBOT;
$('#coverFront').innerHTML = `<svg class="orn a" viewBox="0 0 100 100"><use href="#i-orn"/></svg><svg class="orn b" viewBox="0 0 100 100"><use href="#i-orn"/></svg><svg class="orn c" viewBox="0 0 100 100"><use href="#i-orn"/></svg><svg class="orn d" viewBox="0 0 100 100"><use href="#i-orn"/></svg>
  <div class="sub">Қазақ тілі · 3-сынып</div>${ART.SEAL}<h1>Жылдың<br>төрт мезгілі</h1><div class="sub">3-бөлім. Уақыт</div><div class="date">13.11.2026</div>`;
$('#dots').innerHTML = SEC.map(() => '<i></i>').join('');
let CUR = 0;
function render(i) {
  const s = SEC[i]; CUR = i;
  Lp.innerHTML = s.L ? s.L() : ''; Rp.innerHTML = s.R ? s.R() : ''; X.innerHTML = s.X ? s.X() : '';
  Lp.dataset.no = i * 2 + 2; Rp.dataset.no = i * 2 + 3;
  $('#note').innerHTML = `<div class="k">${s.stage}</div><div class="n">${s.name}</div>${s.pts ? `<span class="p ${s.pts.startsWith('Баға') ? 'g' : ''}">${s.pts}</span>` : ''}${s.book ? `<div class="bk">${ic('book')}<span>Оқулық: ${s.book}</span></div>` : ''}`;
  $('#stageName').innerHTML = `<b>${i + 1}/${SEC.length}</b>&nbsp;${s.name}`;
  $$('#dots i').forEach((d, k) => { d.className = k < i ? 'done' : k === i ? 'cur' : ''; });
  setSeason(s.season);
  gScore = 0; gSent.clear();
  if (s.init) s.init();
}

/* ---------- сөйлеу, субтитр, ауыз ---------- */
const sub = $('#sub'), subp = $('#sub p');
let SPEAK = null;
function sayStart(id) { subp.textContent = CLIPS[id].t; sub.classList.add('on'); $('#robot').classList.add('talking'); SPEAK = {id, t0: performance.now()}; }
function sayEnd(id) { if (SPEAK && SPEAK.id !== id) return; sub.classList.remove('on'); $('#robot').classList.remove('talking'); SPEAK = null; setMouth(0); }
const mouth = () => $('#mouth');
function setMouth(v) { const m = mouth(); if (m) m.style.transform = `scaleY(${(.18 + .82 * v).toFixed(3)})`; }
const envAt = (id, sec) => { const e = CLIPS[id].e, k = Math.floor(sec * 25); return k >= 0 && k < e.length ? +e[k] / 9 : 0; };
const frac = (id, w) => { const t = CLIPS[id].t, i = t.indexOf(w); return i < 0 ? 0 : i / t.length; };

/* ---------- уақыт шкаласы (видео үшін) ---------- */
const FLIP = 1.15, GAP = .22, TARGET = 602;
function buildTimeline() {
  const raw = [];
  let t = 0, holdSum = 0;
  SEC.forEach((s, i) => {
    if (i) { raw.push({t, k: 'flip'}); raw.push({t: t + .5, k: 'swap', i}); raw.push({t: t + FLIP, k: 'flipEnd'}); t += FLIP; }
    else raw.push({t, k: 'swap', i});
    for (const st of s.steps) {
      if (st.say) { const c = CLIPS[st.say]; raw.push({t, k: 'say', id: st.say}); (st.marks || []).forEach(([w, a, arg]) => raw.push({t: t + frac(st.say, w) * c.d, k: 'act', a, arg})); t += c.d; raw.push({t, k: 'end', id: st.say}); t += GAP; }
      else if (st.wait != null) { raw.push({t, k: 'wait', w: st.wait, hold: !!st.hold}); if (st.hold) holdSum += st.wait; t += st.wait; }
      else if (st.act) raw.push({t, k: 'act', a: st.act, arg: st.arg});
    }
  });
  const base = t, kf = Math.max(.6, (TARGET - (base - holdSum)) / holdSum);
  // ұстап тұру (оқушы жұмысы) уақытын TARGET-ке дейін созу
  let shift = 0; const ev = [];
  raw.forEach(e => { const n = {...e, t: e.t + shift}; ev.push(n); if (e.k === 'wait' && e.hold) shift += e.w * (kf - 1); });
  ev.sort((a, b) => a.t - b.t);
  return {ev, total: base + holdSum * (kf - 1), kf, base};
}
let TL = null, EI = 0, SPK = null;
const born = new WeakMap();
function syncAnims(vt) { for (const a of document.getAnimations()) { if (!born.has(a)) born.set(a, vt); a.pause(); a.currentTime = (vt - born.get(a)) * 1000; } }
function applyEv(e) {
  if (e.k === 'swap') render(e.i);
  else if (e.k === 'flip') { const l = $('#leaf'); l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); }
  else if (e.k === 'flipEnd') $('#leaf').classList.remove('go');
  else if (e.k === 'say') { sayStart(e.id); SPK = {id: e.id, t0: e.t}; }
  else if (e.k === 'end') { sayEnd(e.id); SPK = null; }
  else if (e.k === 'act') ACT[e.a](e.arg);
}
window.__timeline = () => { TL = TL || buildTimeline(); return {total: TL.total, kf: TL.kf, base: TL.base, says: TL.ev.filter(e => e.k === 'say').map(e => ({t: e.t, id: e.id})), flips: TL.ev.filter(e => e.k === 'flip').map(e => e.t), swaps: TL.ev.filter(e => e.k === 'swap').map(e => e.t)}; };
window.renderAt = vt => {
  TL = TL || buildTimeline();
  while (EI < TL.ev.length && TL.ev[EI].t <= vt + 1e-6) { const e = TL.ev[EI++]; applyEv(e); syncAnims(e.t); }
  setMouth(SPK ? envAt(SPK.id, vt - SPK.t0) : 0);
  syncAnims(vt);
};

/* ---------- тірі режим (сабақта) ---------- */
let TOKEN = 0, MUTED = false, AUD = null, holdRes = null, started = false, holdKind = null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
function hold(kind) { const h = $('#hold'); h.classList.add('on'); holdKind = kind; return new Promise(r => { holdRes = () => { h.classList.remove('on'); holdRes = null; holdKind = null; r(); }; }); }
function playClip(id, marks, tk) {
  return new Promise(res => {
    const c = CLIPS[id]; let done = false;
    sayStart(id);
    (marks || []).forEach(([w, a, arg]) => setTimeout(() => { if (tk === TOKEN) ACT[a](arg); }, frac(id, w) * c.d * 1000));
    const fin = () => { if (done) return; done = true; if (AUD) AUD.onended = null; AUD = null; sayEnd(id); res(); };
    if (!MUTED) {
      const au = new Audio('audio/' + id + '.mp3'); AUD = au; au.onended = fin;
      au.play().catch(() => setTimeout(fin, c.d * 1000));
    } else setTimeout(fin, c.d * 1000);
    setTimeout(fin, c.d * 1000 + 2500);
  });
}
async function runSteps(i, tk) {
  for (const st of SEC[i].steps) {
    if (tk !== TOKEN) return;
    if (st.say) await playClip(st.say, st.marks, tk);
    else if (st.wait != null) { if (st.hold) await hold(st.hold); else await sleep(st.wait * 1000); }
    else if (st.act) ACT[st.act](st.arg);
    if (st.say) await sleep(GAP * 1000);
  }
}
function stopAll() { TOKEN++; if (AUD) { AUD.onended = null; AUD.pause(); AUD = null; } if (holdRes) holdRes(); $('#hold').classList.remove('on'); sub.classList.remove('on'); $('#robot').classList.remove('talking'); SPEAK = null; setMouth(0); }
async function goTo(i, flip = true) {
  if (i < 0 || i >= SEC.length) return;
  stopAll(); const tk = TOKEN;
  if (flip) { const l = $('#leaf'); l.classList.remove('go'); void l.offsetWidth; l.classList.add('go'); await sleep(500); if (tk !== TOKEN) return; render(i); await sleep(650); l.classList.remove('go'); if (tk !== TOKEN) return; }
  else render(i);
  $('#cover').classList.add('open', 'gone');
  runSteps(i, tk);
}
function liveMouth() {
  if (SPEAK) { const t = AUD && !AUD.paused ? AUD.currentTime : (performance.now() - SPEAK.t0) / 1000; setMouth(envAt(SPEAK.id, t)); }
  requestAnimationFrame(liveMouth);
}

/* ---------- іске қосу ---------- */
function boot(data) {
  try { const d = data && data.scores ? data : JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) ST = Object.assign(ST, d); } catch (e) {}
  render(0);
  if (REC) { syncAnims(0); return; }
  $('#robot').classList.add('enter');
  window.claude?.hot?.snapshot?.(() => ST);
  requestAnimationFrame(liveMouth);
  $('#startBtn').onclick = () => { $('#startBtn').remove(); started = true; stopAll(); const tk = TOKEN; runSteps(0, tk); };
  $('#nextBtn').onclick = () => { if (!started) { $('#startBtn')?.remove(); started = true; } goTo(CUR + 1); };
  $('#prevBtn').onclick = () => goTo(CUR - 1);
  $('#againBtn').onclick = () => { started = true; $('#startBtn')?.remove(); goTo(CUR, false); };
  $('#muteBtn').onclick = e => { MUTED = !MUTED; e.target.textContent = 'Дыбыс: ' + (MUTED ? 'өшірулі' : 'қосулы'); if (MUTED && AUD) AUD.pause(); };
  $('#hold').onclick = () => { if (holdKind === 'game') { const k = +($('#gleaf')?.dataset.k || 0); gameSend(k); } holdRes && holdRes(); };
  $('#jrBtn').onclick = () => { jRefresh(); $('#jr').classList.add('on'); };
  $('#jrClose').onclick = () => $('#jr').classList.remove('on');
  $('#copyBtn').onclick = jCopy;
  $('#showTxt').onclick = () => { const ta = $('#jrTxt'); ta.style.display = 'block'; ta.value = jText(); ta.select(); };
  let clr = 0;
  $('#clrBtn').onclick = e => { if (!clr) { clr = 1; e.target.textContent = 'Растау: барлығын өшіру'; setTimeout(() => { clr = 0; e.target.textContent = 'Тазалау'; }, 4000); return; } clr = 0; e.target.textContent = 'Тазалау'; ST.scores = {}; save(); jRefresh(); };
  addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight') $('#nextBtn').click(); if (e.key === 'ArrowLeft') goTo(CUR - 1); if (e.key === ' ' && holdRes) { e.preventDefault(); $('#hold').click(); } });
  stage.addEventListener('click', e => {
    const t = e.target.closest('button,li[data-go]'); if (!t) return;
    if (t.dataset.go) { started = true; $('#startBtn')?.remove(); goTo(+t.dataset.go); return; }
    if (t.dataset.k) { const n = t.dataset.n, k = t.dataset.k; const s = ST.scores[n] = ST.scores[n] || {};
      if (k === 't2') s.t2 = !s.t2; else { const v = +t.dataset.v; s[k] = s[k] === v ? null : v; }
      save(); jRefresh(); return; }
    if (t.dataset.copy != null) { jCopy(); $('#jr').classList.add('on'); return; }
    if (t.dataset.mood) { const k = +t.dataset.mood; ST.mood[k] = (ST.mood[k] || 0) + 1; save(); t.querySelector('b').textContent = ST.mood[k]; ACT.hl('#' + t.id); return; }
    if (t.id === 'spinBtn') { const left = KIDS.filter(k => !(ST.spun || []).includes(k)); const pool = left.length ? left : KIDS; const n = pool[Math.floor(rand() * pool.length)]; ST.spun = left.length ? [...(ST.spun || []), n] : [n]; save(); spinTo(n); setTimeout(() => ACT.pick(), 3300); return; }
    if (t.id === 'genBtn') { runGen(); return; }
    if (t.dataset.opt) { const k = +t.dataset.opt; $$('.opt').forEach((o, i) => o.classList.toggle(i === 2 ? 'ok' : 'no', i === k || i === 2)); return; }
    if (t.dataset.rf) { ST.tree.push(t.dataset.rf); save(); treeAdd(t.dataset.rf, ST.tree.length - 1); return; }
    if (t.dataset.b != null) { const l = $('#gleaf'); if (!l || l.style.opacity === '0') return; const k = +l.dataset.k; if (GAME[k][1] === +t.dataset.b) { gameSend(k); if (holdKind === 'game' && holdRes) holdRes(); } else { t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); } }
  });
}
const hot = window.claude?.hot;
if (!REC && hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
}
