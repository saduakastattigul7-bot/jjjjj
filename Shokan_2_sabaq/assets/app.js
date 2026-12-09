/* Шоқан Уәлиханов — интерактивті электронды оқулық. Интернетсіз, дискіден/флешкадан ашылады. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- Сақтау (localStorage; болмаса — жадта) ---------- */
const mem = {};
let storageOK = true;
try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) { storageOK = false; }
const Store = {
  get(k, d) { try { const v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) {} return k in mem ? mem[k] : d; },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const K = { scores: 'shokan10_scores_v1', groups: 'shokan10_groups_v1', meta: 'shokan10_meta_v1', refl: 'shokan10_refl_v1', page: 'shokan10_page_v1' };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- Оқушылар (тек есімдері) ---------- */
const STUDENTS = [
  [1, 'Жанарыс', 'm'], [2, 'Жасмин', 'f'], [3, 'Анель', 'f'], [4, 'Нұрислам', 'm'], [5, 'Акерке', 'f'],
  [6, 'Айару', 'f'], [7, 'Айару', 'f'], [8, 'Сабина', 'f'], [9, 'Ұлысұлтан', 'm'], [10, 'Жасмин', 'f'],
  [11, 'Димаш', 'm'], [12, 'Омар', 'm'], [13, 'Нұраділ', 'm'], [14, 'Бейбарыс', 'm'], [15, 'Нұрхан', 'm'],
  [16, 'Еркеназ', 'f'], [17, 'Көркем', 'f'], [18, 'Еркежан', 'f'], [19, 'Рамази', 'm'], [20, 'Айзереару', 'f']
].map(([id, name, sex]) => ({ id, name, sex }));
const GROUPS = [
  { n: '«Ыстықкөл»', emb: '🌊', sub: 'Табиғатты зерттеушілер', c: '#14b3a6' },
  { n: '«Алатау»', emb: '🏔', sub: 'Ел салтын жазушылар', c: '#2b7fe0' },
  { n: '«Жетісу»', emb: '🎻', sub: 'Жыр мен аңыз жинаушылар', c: '#4fae3f' },
  { n: '«Қашғар»', emb: '📜', sub: 'Күнделік авторлары', c: '#e2843a' }
];
const DEFAULT_GROUPS = [[1, 2, 5, 12, 18], [4, 3, 6, 14, 17], [9, 7, 8, 15, 16], [11, 10, 13, 19, 20]];
const TWINS = [[2, 10], [6, 7]]; // аттас оқушылар әртүрлі топта болсын
const stu = id => STUDENTS.find(s => s.id === id);
function groupOf(id) { const g = Groups.get(); for (let i = 0; i < 4; i++) if (g[i].includes(id)) return i; return 0; }

/* ---------- Масштаб ---------- */
function fit() {
  const s = Math.min(innerWidth / 1600, innerHeight / 900);
  $('#stage').style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fit);

/* ---------- Навигация ---------- */
const pages = $$('.page');
let cur = 0, animT = null;
const App = {
  go(n, instant) {
    n = Math.max(0, Math.min(pages.length - 1, n));
    if (n === cur && !instant) return;
    clearTimeout(animT);
    pages.forEach(p => p.classList.remove('out-fwd', 'in-fwd', 'out-back', 'in-back', 'active'));
    const old = pages[cur], neu = pages[n];
    if (!instant && old !== neu) {
      const fwd = n > cur;
      old.classList.add(fwd ? 'out-fwd' : 'out-back');
      neu.classList.add('active', fwd ? 'in-fwd' : 'in-back');
      animT = setTimeout(() => pages.forEach(p => p.classList.remove('out-fwd', 'in-fwd', 'out-back', 'in-back')), 900);
    } else neu.classList.add('active');
    const prev = cur; cur = n;
    neu.scrollTop = 0;
    Store.set(K.page, cur);
    App.ui(); StageTimer.reset(); Hooks.enter(cur, prev);
  },
  next() { App.go(cur + 1); }, prev() { App.go(cur - 1); },
  ui() {
    $('#ptitle').textContent = pages[cur].dataset.title;
    $('#pnum').textContent = `${cur + 1} / ${pages.length}`;
    $('#btnBack').disabled = cur === 0; $('#btnNext').disabled = cur === pages.length - 1;
    $$('#pdots i').forEach((d, i) => { d.className = i === cur ? 'on' : i < cur ? 'done' : ''; });
    $$('#tocList li').forEach((li, i) => li.classList.toggle('on', i === cur));
  },
  toc(force) { const t = $('#toc'); t.classList.toggle('open', force === undefined ? !t.classList.contains('open') : force); },
  fs() {
    const d = document;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      const e = d.documentElement; (e.requestFullscreen || e.webkitRequestFullscreen || function () {}).call(e);
    } else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  },
  build() {
    const dots = $('#pdots'), list = $('#tocList');
    pages.forEach((p, i) => {
      const d = document.createElement('i'); d.title = p.dataset.title; d.onclick = () => App.go(i); dots.appendChild(d);
      const li = document.createElement('li');
      li.innerHTML = `<span class="ti">${p.dataset.icon || '•'}</span><span class="tn">${i + 1}</span><span class="tt">${p.dataset.title}</span><span class="tm">${+p.dataset.min ? p.dataset.min + ' мин' : ''}</span>`;
      li.onclick = () => { App.go(i); App.toc(false); };
      list.appendChild(li);
    });
  }
};
window.App = App;

addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { if (e.key === 'Enter' && $('#pin').classList.contains('open')) Teacher.submit(); return; }
  if (e.key === 'Escape') { Journal.close(); Teacher.close(); App.toc(false); return; }
  if ($('.modal.open') || !$('#boot').classList.contains('hide')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); App.next(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); App.prev(); }
});

/* ---------- Таймерлер ---------- */
const fmt = s => { const a = Math.abs(s); return (s < 0 ? '+' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); };
let lessonStart = null;
const StageTimer = {
  left: 0, run: false,
  reset() { this.left = (+pages[cur].dataset.min || 0) * 60; this.run = false; this.draw(); },
  toggle() { if (!+pages[cur].dataset.min) return; this.run = !this.run; this.draw(); },
  tick() { if (this.run) { this.left--; this.draw(); if (this.left === 0) toast('⏰ Кезең уақыты аяқталды!'); } },
  draw() { const b = $('#stageTimer'); $('#stageTime').textContent = fmt(this.left); b.classList.toggle('run', this.run); b.classList.toggle('over', this.left < 0); }
};
$('#stageTimer').onclick = () => StageTimer.toggle();
setInterval(() => {
  StageTimer.tick();
  if (lessonStart) $('#lessonClock').textContent = fmt(Math.floor((Date.now() - lessonStart) / 1000));
}, 1000);

/* ---------- Мұғалім режимі ---------- */
const PIN = '1835';
const Teacher = {
  toggle() { if (document.body.classList.contains('teacher')) { document.body.classList.remove('teacher'); toast('🔒 Жауап кілттері жасырылды'); } else { $('#pinIn').value = ''; $('#pinErr').textContent = ''; $('#pin').classList.add('open'); setTimeout(() => $('#pinIn').focus(), 50); } },
  submit() { if ($('#pinIn').value === PIN) { document.body.classList.add('teacher'); Teacher.close(); toast('🔑 Мұғалім режимі қосылды: жауап кілттері ашық'); } else { $('#pinErr').textContent = 'Код қате'; $('#pinIn').select(); } },
  close() { $('#pin').classList.remove('open'); }
};
window.Teacher = Teacher;

/* ---------- 3D tilt ---------- */
document.addEventListener('mousemove', e => {
  const el = e.target.closest && e.target.closest('.tilt');
  if (!el) return;
  if (el.dataset.base === undefined) { const t = getComputedStyle(el).transform; el.dataset.base = t === 'none' ? '' : t; }
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  el.style.transform = `${el.dataset.base} perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg) translateZ(10px)`;
});
document.addEventListener('mouseout', e => {
  const el = e.target.closest && e.target.closest('.tilt');
  if (el && !el.contains(e.relatedTarget)) el.style.transform = el.dataset.base || '';
});

/* ---------- Психологиялық ахуал: компас ---------- */
const DIRS = [
  ['ШЫНДЫҚ', 'Шынымды айтсам, бүгінгі көңіл-күйім… , себебі…'],
  ['БІЛІМ', 'Шоқан сияқты мен де … туралы көбірек білгім келеді.'],
  ['ЫНТЫМАҚ', 'Жаныңдағы досыңа жылы сөз айт: «Сен … адамсың, себебі…»'],
  ['ЖАУАПКЕРШІЛІК', 'Бүгінгі сабақта мен … үшін жауап беремін.']
];
let needleDeg = 0;
const Climate = {
  spin() {
    const idx = Math.floor(Math.random() * 4);
    const base = needleDeg - (needleDeg % 360);
    needleDeg = base + 360 * 4 + idx * 90;
    $('#needle').style.transform = `rotate(${needleDeg}deg)`;
    $('#climateDir').textContent = 'Компас айналуда…'; $('#climateTxt').textContent = '…';
    setTimeout(() => {
      $('#climateDir').textContent = '🧭 ' + DIRS[idx][0]; $('#climateTxt').textContent = DIRS[idx][1];
      const c = $('#climateOut'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    }, 3200);
  }
};
window.Climate = Climate;

/* ---------- Топтар ---------- */
const Groups = {
  get() { const g = Store.get(K.groups, null); return Array.isArray(g) && g.length === 4 ? g : DEFAULT_GROUPS.map(a => a.slice()); },
  set(g) { Store.set(K.groups, g); Groups.render(); Journal.render(); Bars.render(); },
  render() {
    const g = Groups.get();
    $('#groupsBox').innerHTML = g.map((ids, i) => `
      <div class="grp g${i + 1}">
        <div class="grp-h"><span class="emb">${GROUPS[i].emb}</span><div><b>${i + 1}-топ ${GROUPS[i].n}</b><small>${GROUPS[i].sub}</small></div></div>
        ${ids.map((id, k) => { const s = stu(id); return `<div class="mem" style="animation-delay:${(i * 5 + k) * 0.05}s"><span class="av" style="background:${GROUPS[i].c}">${s.name[0]}</span>${s.name}</div>`; }).join('')}
      </div>`).join('');
  },
  shuffle() {
    let g;
    for (let t = 0; t < 500; t++) {
      const ids = STUDENTS.map(s => s.id).sort(() => Math.random() - .5);
      g = [0, 1, 2, 3].map(i => ids.slice(i * 5, i * 5 + 5));
      const ok = TWINS.every(([a, b]) => !g.some(gr => gr.includes(a) && gr.includes(b)));
      if (ok) break;
    }
    Groups.set(g); toast('🔀 Топтар жаңадан құрылды');
  },
  reset() { Groups.set(DEFAULT_GROUPS.map(a => a.slice())); toast('↺ Бастапқы бөлу қалпына келді'); }
};
window.Groups = Groups;

/* ---------- Өмір жолы: 3D карусель ---------- */
const LIFE = [
  ['1835', '🏕', 'Дүниеге келуі', 'Қостанай өңіріндегі Құсмұрын бекінісінде туған. Шын есімі — Мұхаммед-Қанапия. Әкесі Шыңғыс — Абылай ханның немересі.'],
  ['1847–1853', '🎓', 'Омбы кадет корпусы', 'Тарих, география, шығыстану, тілдерді терең меңгерді. Г. Н. Потанинмен достасты. Ұстаздары оның ерекше дарынын байқады.'],
  ['1853', '🎖', 'Офицер', 'Корнет атағын алып, Батыс Сібір генерал-губернаторы Г. Х. Гасфордтың адъютанты болды.'],
  ['1854–1856', '✉️', 'Достоевскиймен достық', 'Омбыда Ф. М. Достоевскиймен танысып, өмірлік дос болды. Жазушы хаттарында Шоқанның халқына қызмет етуін армандады.'],
  ['1856', '🌊', 'Ыстықкөл сапары', '«Ыстықкөл сапарының күнделігін» жазды. «Манас» жырының «Көкетайдың асы» бөлімін алғаш қағазға түсірді. Құлжаға барды.'],
  ['1857', '🧭', 'Ғалым', 'Орыс география қоғамының толық мүшесі болып сайланды. Ғылыми еңбектері Еуропаға танылды.'],
  ['1858–1859', '🐫', 'Қашғар сапары', 'Әлімбай деген көпес кейпінде Қашғарияға барып, «Алтышаһардың жай-күйі туралы» еңбегін жазды.'],
  ['1860–1865', '🕯', 'Соңғы жылдар', 'Петербургте ғылыммен айналысты, сот реформасы туралы жазба жазды. 1865 жылы Көшентоғанда 29 жасында дүниеден өтті.']
];
let carI = 0;
const Carousel = {
  build() {
    const c = $('#carousel'), n = LIFE.length, R = 470;
    c.innerHTML = LIFE.map((d, i) => `<div class="cc" style="transform:rotateY(${i * 360 / n}deg) translateZ(${R}px)" onclick="Carousel.to(${i})"><span class="ic">${d[1]}</span><div class="yr">${d[0]}</div><h5>${d[2]}</h5><p>${d[3]}</p></div>`).join('');
    c.style.transform = `translateZ(-${R}px) rotateY(0deg)`; Carousel.ui();
  },
  step(d) { carI += d; Carousel.apply(); },
  to(i) { const n = LIFE.length; const curMod = ((carI % n) + n) % n; let diff = i - curMod; if (diff > n / 2) diff -= n; if (diff < -n / 2) diff += n; carI += diff; Carousel.apply(); },
  apply() { $('#carousel').style.transform = `translateZ(-470px) rotateY(${-carI * 360 / LIFE.length}deg)`; Carousel.ui(); },
  ui() { const n = LIFE.length, k = ((carI % n) + n) % n; $('#carYear').textContent = LIFE[k][0]; $$('#carousel .cc').forEach((el, i) => el.style.opacity = i === k ? 1 : .55); }
};
window.Carousel = Carousel;

/* ---------- Орбита ---------- */
const SATS = [['Идея', 'не айтады?', '#e2643a'], ['Композиция', 'қалай құрылды?', '#2b7fe0'], ['Стиль, тіл', 'қалай айтады?', '#14b3a6'], ['Жанр', 'күнделік', '#8a5bd6'], ['Оқырман', 'кімге айтады?', '#4fae3f']];
let orbitOn = false, orbitT = 0;
function orbitBuild() { $('#orbitSats').innerHTML = SATS.map(s => `<div class="sat" style="background:radial-gradient(circle at 30% 25%,${s[2]}cc,${s[2]})">${s[0]}<small>${s[1]}</small></div>`).join(''); }
function orbitLoop() {
  if (!orbitOn) return;
  orbitT += 0.004;
  $$('#orbitSats .sat').forEach((el, i) => {
    const a = orbitT + i * 2 * Math.PI / SATS.length, x = 340 * Math.cos(a), y = 120 * Math.sin(a), sc = .78 + .3 * (Math.sin(a) + 1) / 2;
    el.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) scale(${sc})`;
    el.style.zIndex = Math.sin(a) > 0 ? 60 : 10; el.style.opacity = .7 + .3 * (Math.sin(a) + 1) / 2;
  });
  requestAnimationFrame(orbitLoop);
}

/* ---------- Венн (жұптық) ---------- */
const VENN = [
  ['Лирикалық қаһарман — күрескер батыр', 'm'], ['Өлең, толғау (поэзия)', 'm'], ['Ашу-ыза, намыс, қайрат үні', 'm'], ['«Мен» сөзінің анафоралық қайталануы', 'm'], ['Әсірелеу, теңеу, ұран сөздер', 'm'],
  ['Күнделік — деректі проза', 's'], ['Ғалым-зерттеуші, бақылаушы', 's'], ['Нақты күн, ай, жер атаулары', 's'], ['Сабырлы, нақты баяндау', 's'], ['Табиғат пен салт туралы деректер', 's'],
  ['Бірінші жақтан («мен») айтылады', 'c'], ['Автор бейнесі шығарманы біріктіреді', 'c'], ['Ел тағдырына алаңдау', 'c'], ['Халқына адалдық', 'c']
];
const VENN_ORDER = [5, 0, 11, 7, 2, 13, 9, 3, 10, 6, 1, 12, 8, 4];
let vSel = null;
const Venn = {
  reset() { $('#vennPool').innerHTML = VENN_ORDER.map(i => `<div class="chipv" draggable="true" data-ans="${VENN[i][1]}" id="vc${i}">${VENN[i][0]}</div>`).join(''); $$('.vz-body').forEach(b => b.innerHTML = ''); Venn.bind(); },
  bind() {
    $$('.chipv').forEach(ch => {
      ch.ondragstart = e => { e.dataTransfer.setData('text/plain', ch.id); ch.classList.remove('ok', 'bad'); };
      ch.onclick = e => { e.stopPropagation(); if (vSel) vSel.classList.remove('sel'); vSel = vSel === ch ? null : ch; if (vSel) vSel.classList.add('sel'); };
    });
  },
  place(ch, zone) { ch.classList.remove('ok', 'bad', 'sel'); (zone.dataset.zone === 'pool' ? zone : $('.vz-body', zone)).appendChild(ch); vSel = null; },
  check() {
    let ok = 0;
    $$('.vz .chipv').forEach(ch => { const z = ch.closest('.vz').dataset.zone, r = z === ch.dataset.ans; ch.classList.toggle('ok', r); ch.classList.toggle('bad', !r); if (r) ok++; });
    toast(`✔ Дұрыс орналасқан: ${ok} / ${VENN.length}`);
  }
};
window.Venn = Venn;
$$('[data-zone]').forEach(z => {
  z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
  z.addEventListener('dragleave', () => z.classList.remove('over'));
  z.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); z.classList.remove('over'); const ch = document.getElementById(e.dataTransfer.getData('text/plain')); if (ch) Venn.place(ch, z); });
  z.addEventListener('click', e => { if (vSel && !e.target.closest('.chipv')) Venn.place(vSel, z); });
});

/* ---------- Бекіту тесті ---------- */
const QUIZ = [
  ['Шоқан 1835 жылы Құсмұрын бекінісінде туған.', 'a'],
  ['Шоқанның шын есімі — Мұхаммед-Қанапия.', 'a'],
  ['Ыстықкөл сапары 1858 жылы болған.', 'j', '1856 жылы'],
  ['Шоқан «Манас» жырының «Көкетайдың асы» бөлімін алғаш қағазға түсірді.', 'a'],
  ['Күнделікте автор үшінші жақтан баяндайды.', 'j', 'бірінші жақтан'],
  ['Автор бейнесі шығарманың идеясы мен стилін біріктіріп тұрады.', 'a'],
  ['Махамбеттің «Мен, мен, мен едім» өлеңі — деректі проза.', 'j', 'лирика, толғау'],
  ['Шоқан Ф. М. Достоевскиймен дос болған.', 'a']
];
const Quiz = {
  build() {
    $('#quiz').innerHTML = QUIZ.map((q, i) => `<div class="qi" id="q${i}"><span class="qn">${i + 1}</span><span class="qt">${q[0]}</span><span class="qk">${q[1] === 'a' ? 'Ақиқат' : 'Жалған — ' + q[2]}</span><span class="qb"><button data-v="a" onclick="Quiz.pick(${i},'a')">А · Ақиқат</button><button data-v="j" onclick="Quiz.pick(${i},'j')">Ж · Жалған</button></span></div>`).join('');
  },
  pick(i, v) { $$(`#q${i} .qb button`).forEach(b => b.className = b.dataset.v === v ? 'pick-' + v : ''); $(`#q${i}`).dataset.v = v; },
  check() {
    let ok = 0;
    QUIZ.forEach((q, i) => { const el = $(`#q${i}`), r = el.dataset.v === q[1]; el.classList.add('checked'); el.classList.toggle('ok', r); el.classList.toggle('bad', !r); if (r) ok++; });
    toast(`Сынып нәтижесі: ${ok} / ${QUIZ.length}`);
  },
  reset() { Quiz.build(); }
};
window.Quiz = Quiz;

/* ---------- Электронды журнал ---------- */
const MAX = [1, 3, 2, 3, 1];
const TASKS = ['1-тапс.', '2-тапс.', '3-тапс.', '4-тапс.', '5-тапс.'];
const TASKN = ['Үй жұмысы', 'Топтық', 'Жұптық', 'Жеке', 'Бекіту'];
function scores() { return Store.get(K.scores, {}); }
function rowOf(sc, id) { return (sc[id] || ['', '', '', '', '']).slice(0, 5); }
function total(r) { return r.reduce((a, v) => a + (v === '' || v == null ? 0 : +v), 0); }
function filled(r) { return r.some(v => v !== '' && v != null); }
function grade(t) { return t >= 9 ? 5 : t >= 7 ? 4 : t >= 5 ? 3 : 2; }
const GCOL = { 5: '#3a9e30', 4: '#2b8fd6', 3: '#f0941c', 2: '#e0533a' };
const numStr = v => String(v).replace('.', ',');

const Journal = {
  open() { Journal.render(); $('#jText').hidden = true; $('#journal').classList.add('open'); },
  close() { $('#journal').classList.remove('open'); },
  render() {
    const sc = scores(), meta = Store.get(K.meta, {});
    $('#jClass').value = meta.cls || ''; $('#jDate').value = meta.date || new Date().toISOString().slice(0, 10); $('#jSubj').value = meta.subj || 'Қазақ әдебиеті';
    let h = `<tr><th>№</th><th>Оқушы</th><th>Топ</th>${TASKS.map((t, i) => `<th>${t}<small>${TASKN[i]} · ${MAX[i]} балл</small></th>`).join('')}<th>Барлығы<small>10 балл</small></th><th>Баға</th></tr>`;
    STUDENTS.forEach(s => {
      const r = rowOf(sc, s.id), g = groupOf(s.id), t = total(r);
      h += `<tr data-id="${s.id}"><td>${s.id}</td><td class="nm">${s.name}</td><td><span class="gchip" style="background:${GROUPS[g].c}">${g + 1} ${GROUPS[g].n}</span></td>`
        + r.map((v, i) => `<td><input type="number" min="0" max="${MAX[i]}" step="0.5" data-t="${i}" value="${v === '' || v == null ? '' : v}" class="${v !== '' && +v === MAX[i] ? 'full' : ''}"></td>`).join('')
        + `<td class="tot">${filled(r) ? numStr(t) : '—'}</td><td>${filled(r) ? `<span class="grade" style="background:${GCOL[grade(t)]}">${grade(t)}</span>` : '—'}</td></tr>`;
    });
    $('#jTable').innerHTML = h;
    $('#jGroupFill').innerHTML = '<b>2-тапсырма топқа:</b>' + GROUPS.map((G, i) => `<span class="gf" style="background:${G.c}">${i + 1}-топ <input type="number" min="0" max="3" step="0.5" id="gf${i}"><button onclick="Journal.fillGroup(${i})">Қою</button></span>`).join('');
  },
  save(id, t, v) {
    const sc = scores(); const r = rowOf(sc, id);
    if (v === '' || v == null || isNaN(+v)) r[t] = ''; else r[t] = Math.max(0, Math.min(MAX[t], Math.round(+v * 2) / 2));
    sc[id] = r; Store.set(K.scores, sc); return r;
  },
  fillGroup(i) {
    const v = $('#gf' + i).value; if (v === '') return toast('Алдымен балды жазыңыз');
    Groups.get()[i].forEach(id => Journal.save(id, 1, v.replace(',', '.')));
    Journal.render(); Bars.render(); toast(`${i + 1}-топ мүшелеріне 2-тапсырмаға балл қойылды`);
  },
  rows() {
    const sc = scores();
    return STUDENTS.map(s => { const r = rowOf(sc, s.id), t = total(r), g = groupOf(s.id); return [s.id, s.name, `${g + 1}-топ ${GROUPS[g].n}`, ...r.map(v => v === '' ? '' : numStr(v)), filled(r) ? numStr(t) : '', filled(r) ? grade(t) : '']; });
  },
  header() { return ['№', 'Оқушы', 'Топ', ...TASKS.map((t, i) => `${t} ${TASKN[i]} (${MAX[i]} балл)`), 'Барлығы (10 балл)', 'Баға']; },
  metaLine() { const m = Store.get(K.meta, {}); return `Шоқан Уәлиханов өмірі мен шығармашылығы · ${m.subj || 'Қазақ әдебиеті'} · Сынып: ${m.cls || '—'} · Күні: ${m.date || new Date().toISOString().slice(0, 10)}`; },
  tsv() { return [Journal.metaLine(), Journal.header().join('\t'), ...Journal.rows().map(r => r.join('\t'))].join('\n'); },
  copy() {
    const txt = Journal.tsv();
    const fallback = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = 0; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); toast(ok ? '📋 Нәтижелер көшірілді — Excel/Word-қа қойыңыз (Ctrl+V)' : 'Көшіру мүмкін болмады — «Мәтін түрінде» батырмасын басыңыз'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => toast('📋 Нәтижелер көшірілді — Excel/Word-қа қойыңыз (Ctrl+V)'), fallback); else fallback();
  },
  csv() {
    const esc = v => { v = String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const lines = [[Journal.metaLine()], Journal.header(), ...Journal.rows()].map(r => r.map(esc).join(';'));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `Shokan_sabak_bagalau_${(Store.get(K.meta, {}).date || new Date().toISOString().slice(0, 10))}.csv`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('⬇ CSV файлы жүктелді (Excel-де ашылады)');
  },
  text() { const t = $('#jText'); t.hidden = false; t.value = Journal.tsv(); t.focus(); t.select(); },
  print() { if (!$('#journal').classList.contains('open')) Journal.open(); setTimeout(() => window.print(), 100); },
  clear() { if (confirm('Барлық балдарды өшіру керек пе? Бұл әрекетті қайтару мүмкін емес.')) { Store.set(K.scores, {}); Journal.render(); Bars.render(); toast('🗑 Журнал тазаланды'); } }
};
window.Journal = Journal;
$('#jTable').addEventListener('change', e => {
  const inp = e.target; if (!inp.dataset.t) return;
  const id = +inp.closest('tr').dataset.id, t = +inp.dataset.t;
  const r = Journal.save(id, t, inp.value.replace(',', '.'));
  inp.value = r[t]; inp.classList.toggle('full', r[t] !== '' && +r[t] === MAX[t]);
  const tr = inp.closest('tr'), tt = total(r);
  tr.querySelector('.tot').textContent = filled(r) ? numStr(tt) : '—';
  tr.lastElementChild.innerHTML = filled(r) ? `<span class="grade" style="background:${GCOL[grade(tt)]}">${grade(tt)}</span>` : '—';
  Bars.render();
});
$('#jTable').addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.t) return;
  e.preventDefault(); e.target.dispatchEvent(new Event('change', { bubbles: true }));
  const tr = e.target.closest('tr').nextElementSibling; if (tr) tr.querySelector(`input[data-t="${e.target.dataset.t}"]`).focus();
});
['jClass', 'jDate', 'jSubj'].forEach(id => $('#' + id).addEventListener('input', () => Store.set(K.meta, { cls: $('#jClass').value, date: $('#jDate').value, subj: $('#jSubj').value })));
$('#journal').addEventListener('click', e => { if (e.target.id === 'journal') Journal.close(); });

/* ---------- Бағалау диаграммасы ---------- */
const Bars = {
  render() {
    const sc = scores(), g = Groups.get();
    $('#bars').innerHTML = g.map((ids, i) => {
      const rs = ids.map(id => rowOf(sc, id)).filter(filled), avg = rs.length ? rs.reduce((a, r) => a + total(r), 0) / rs.length : 0;
      return `<div class="bar"><div class="bv" style="color:${GROUPS[i].c}">${rs.length ? avg.toFixed(1).replace('.', ',') : '—'}</div><div class="bb" style="height:${Math.max(6, avg * 36)}px;background:linear-gradient(180deg,${GROUPS[i].c}bb,${GROUPS[i].c})"></div><div class="bl">${GROUPS[i].emb} ${i + 1}-топ<br>${GROUPS[i].n}</div><div class="bs">бағаланғаны: ${rs.length}/5</div></div>`;
    }).join('');
  }
};

/* ---------- Рефлексия ---------- */
const Refl = {
  get() { return Store.get(K.refl, [0, 0, 0]); },
  add(i) { const r = Refl.get(); r[i]++; Store.set(K.refl, r); Refl.draw(i); },
  reset() { Store.set(K.refl, [0, 0, 0]); Refl.draw(); },
  draw(b) { Refl.get().forEach((v, i) => { const el = $('#rc' + i); el.textContent = v; if (i === b) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } }); }
};
window.Refl = Refl;

/* ---------- Бет ауысқандағы әрекеттер ---------- */
const Hooks = {
  enter(n, prev) {
    const t = pages[n].dataset.title;
    const v = $('#vid'); if (v && !v.paused && !t.startsWith('Бейнежазба')) v.pause();
    orbitOn = t.startsWith('Теориялық'); if (orbitOn) requestAnimationFrame(orbitLoop);
    if (t === 'Бағалау') Bars.render();
  }
};

/* ---------- Іске қосу ---------- */
$$('.f-front').forEach(f => { const w = document.createElement('div'); w.className = 'f-txt'; Array.from(f.childNodes).filter(n => !(n.nodeType === 1 && n.tagName === 'SPAN')).forEach(n => w.appendChild(n)); f.appendChild(w); });
App.build(); Groups.render(); Carousel.build(); orbitBuild(); Venn.reset(); Quiz.build(); Refl.draw(); Bars.render();
pages[0].classList.add('active'); App.ui(); StageTimer.reset(); fit();

// Диск жүктелу анимациясы + суреттерді алдын ала жүктеу
const imgs = ['shokan_portret', 'shokan_multfilm', ...Array.from({ length: 12 }, (_, i) => 'kadr' + (i + 1))];
const msgs = ['Диск оқылуда…', 'Беттер жүктелуде…', 'Суреттер мен бейнежазба дайындалуда…', '3D анимация қосылуда…', 'Электронды журнал дайын…'];
let loaded = 0, prog = 0;
imgs.forEach(n => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = `assets/img/${n}.jpg`; });
const bootT = setInterval(() => {
  prog = Math.min(100, prog + 4 + Math.random() * 6, 30 + loaded / imgs.length * 70);
  $('#bootFill').style.width = prog + '%';
  $('#bootStatus').textContent = msgs[Math.min(msgs.length - 1, Math.floor(prog / 21))];
  if (prog >= 100) {
    clearInterval(bootT); $('#bootStatus').textContent = storageOK ? '✔ Дайын! Журнал балдары осы компьютерде сақталады.' : '⚠ Браузер сақтауға рұқсат бермеді: сабақ соңында журналды міндетті түрде көшіріп алыңыз.';
    const b = $('#bootStart'); b.hidden = false;
    const last = Store.get(K.page, 0);
    if (last > 0 && last < pages.length) {
      const r = document.createElement('button'); r.className = 'btn3d ghost'; r.textContent = `⟳ ${last + 1}-беттен жалғастыру`;
      r.onclick = () => { start(); App.go(last, true); }; b.after(r);
    }
  }
}, 90);
function start() {
  $('#boot').classList.add('hide'); lessonStart = Date.now();
  try { App.fs(); } catch (e) {}
}
$('#bootStart').onclick = start;
})();
