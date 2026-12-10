/* Ш. Уәлиханов «Ыстықкөл күнделігі» — 2-сабақ. Интерактивті электронды оқулық, интернетсіз ашылады. */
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
const K = { scores: 'shokan9_scores_v2', roster: 'shokan9_roster_v2', split: 'shokan9_split_v2', meta: 'shokan9_meta_v1', mood: 'shokan9_mood_v1', page: 'shokan9_page_v1' };

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }

/* ---------- Оқушылар тізімі: есімдерді мұғалім өзі жазады ---------- */
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GROUPS = [
  { n: '«Ыстықкөл»', emb: '🌊', img: 'kadr11', sub: 'Саяхатнама', c: '#14b3a6', pdf: '2-tapsyrma_1-top_Ystyqkol.pdf' },
  { n: '«Алатау»', emb: '🏔', img: 'kadr14', sub: 'Виртуалды экскурсия', c: '#2b7fe0', pdf: '2-tapsyrma_2-top_Alatau.pdf' },
  { n: '«Жетісу»', emb: '🐎', img: 'kadr5', sub: 'Газет репортажы', c: '#4fae3f', pdf: '2-tapsyrma_3-top_Jetisu.pdf' },
  { n: '«Манас»', emb: '🎻', img: 'kadr7', sub: 'Сұхбат', c: '#e2843a', pdf: '2-tapsyrma_4-top_Manas.pdf' },
  { n: '«Күнделік»', emb: '📜', img: 'kadr8', sub: 'Кітап буклеті', c: '#8a5bd6', pdf: '2-tapsyrma_5-top_Kundelik.pdf' },
  { n: '«Көкшетау»', emb: '🏡', img: 'kadr16', sub: 'Шоқанға хат', c: '#d64f7a', pdf: '2-tapsyrma_6-top_Kokshetau.pdf' }
];
const Roster = {
  get() { const r = Store.get(K.roster, null); return r && Array.isArray(r.list) ? r : { list: [], next: 1 }; },
  list() { return Roster.get().list; },
  name(id) { const s = Roster.list().find(x => x.id === id); return s ? s.name : ''; },
  // Тізім өзгерсе, бұрынғы оқушының id-і (демек балдары) сақталады
  parse(text) {
    const old = Roster.get(), pool = old.list.slice(); let next = old.next;
    const list = text.split(/\r?\n/).map(t => t.trim().replace(/^\d+[.)]\s*/, '')).filter(Boolean).slice(0, 40).map(name => {
      const k = pool.findIndex(x => x.name === name);
      if (k >= 0) return pool.splice(k, 1)[0];
      return { id: next++, name };
    });
    Store.set(K.roster, { list, next });
  },
  text() { return Roster.list().map(s => s.name).join('\n'); }
};
window.Roster = Roster;
function split() { const s = Store.get(K.split, null); return s && Array.isArray(s.g) ? s : { k: 4, g: [] }; }
function groupsNow() { const ids = new Set(Roster.list().map(s => s.id)); return split().g.map(g => g.filter(id => ids.has(id))); }
function groupOf(id) { const g = groupsNow(); for (let i = 0; i < g.length; i++) if (g[i].includes(id)) return i; return -1; }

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
  if (e.key === 'Escape') { Journal.close(); Teacher.close(); Bank.close(); App.toc(false); return; }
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

/* ---------- Көңіл-күй күнделігі ---------- */
const MOODS = [['☀️', 'Шуақты', 'Көңілім көтеріңкі'], ['⛅', 'Бұлтты-шуақ', 'Жақсы, бірақ сәл алаңмын'], ['🌧', 'Жаңбырлы', 'Сәл мұңдымын'], ['🌈', 'Кемпірқосақ', 'Жаңалыққа дайынмын'], ['🌬', 'Желді', 'Ойым шашыраңқы']];
const Mood = {
  get() { const m = Store.get(K.mood, null); return m && m.a && m.b ? m : { a: [0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0] }; },
  build() {
    [['#moods', 'a'], ['#moods2', 'b']].forEach(([sel, k]) => {
      $(sel).innerHTML = MOODS.map((m, i) => `<button class="mood tilt m${i}" onclick="Mood.add('${k}',${i})" oncontextmenu="event.preventDefault();Mood.dec('${k}',${i})"><span class="me">${m[0]}</span><b>${m[1]}</b><small>${m[2]}</small><i id="mc${k}${i}">0</i></button>`).join('');
    });
    Mood.draw();
  },
  add(k, i) { const m = Mood.get(); m[k][i]++; Store.set(K.mood, m); Mood.draw(k, i); },
  dec(k, i) { const m = Mood.get(); if (m[k][i] > 0) { m[k][i]--; Store.set(K.mood, m); Mood.draw(k, i); } },
  reset(k) { const m = Mood.get(); (k ? [k] : ['a', 'b']).forEach(kk => { m[kk] = [0, 0, 0, 0, 0]; }); Store.set(K.mood, m); Mood.draw(); toast('↺ Белгілер нөлге түсті'); },
  draw(k, b) { const m = Mood.get(); ['a', 'b'].forEach(kk => m[kk].forEach((v, i) => { const el = $('#mc' + kk + i); el.textContent = v; if (kk === k && i === b) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } })); }
};
window.Mood = Mood;

/* ---------- Топқа бөлу генераторы ---------- */
const Groups = {
  setK(k) { const s = split(); s.k = k; Store.set(K.split, s); Groups.renderK(); },
  renderK() { const k = split().k; $$('.kbtn').forEach(b => b.classList.toggle('on', +b.dataset.k === k)); },
  generate() {
    const list = Roster.list(), k = split().k;
    if (list.length < k) return toast(list.length ? `Оқушы саны ${k} топқа бөлуге жетпейді` : '✏ Алдымен оқушылар тізімін жазыңыз');
    const ids = list.map(s => s.id);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    const g = Array.from({ length: k }, () => []);
    ids.forEach((id, i) => g[i % k].push(id));
    Store.set(K.split, { k, g });
    Groups.render(true); gtBuild(); Bars.render();
    toast(`🎲 ${list.length} оқушы ${k} топқа бөлінді`);
  },
  render(anim) {
    const g = groupsNow(), k = g.length, all = Roster.list();
    const unassigned = all.filter(s => groupOf(s.id) < 0);
    $('#rosterN').textContent = all.length;
    const box = $('#groupsBox');
    if (!k) { box.className = 'gres empty'; box.innerHTML = '<div class="gempty">🎲 Тізімді жазып, топ санын таңдаңыз да, <b>«Топқа бөлу»</b> батырмасын басыңыз.</div>'; return; }
    box.className = 'gres k' + k + (anim ? ' deal' : '');
    box.innerHTML = g.map((ids, i) => `
      <div class="gcard" style="--c:${GROUPS[i].c};--d:${i * 0.12}s">
        <div class="gc-img"><img src="assets/img/${GROUPS[i].img}.jpg" alt=""><span>${GROUPS[i].emb} ${i + 1}-топ ${GROUPS[i].n}</span></div>
        <div class="gc-sub">${GROUPS[i].sub} · ${ids.length} оқушы</div>
        <div class="gc-mem">${ids.map((id, m) => `<span style="--m:${(i + m * k) * 0.04}s">${esc(Roster.name(id))}</span>`).join('')}</div>
      </div>`).join('')
      + (unassigned.length ? `<div class="gwarn">⚠ Тізімге жаңа есім қосылды (${unassigned.map(s => esc(s.name)).join(', ')}). Қайта <b>«Топқа бөлу»</b> батырмасын басыңыз.</div>` : '');
  }
};
window.Groups = Groups;
let rosterT;
document.addEventListener('input', e => {
  if (e.target.id !== 'roster') return;
  clearTimeout(rosterT);
  rosterT = setTimeout(() => { Roster.parse(e.target.value); Groups.render(); gtBuild(); Bars.render(); }, 250);
});

/* ---------- Үзінділер банкі (оқулық, 109–121-беттер) ---------- */
const BANK = [
  ['Арман, сапар', 'Г. Потанин', '117', 'Оқып жүргенде Шоқан Орта Азияны кезуді арман етер еді. (…) Оны көргенде Орта Азияның мидай даласының, сыры ашылмаған жұмбақ даланың қақпасы алдында тұрған тәрізді болар едік.'],
  ['Күнделік', 'Б. Кенжебаев', '117', 'Жүрген жері, жол-жөнекей көрген-білгені жөнінде көптеген көркем очерктер, қызықты жол көріністері, күнделік жазып жүрді.'],
  ['Жетісу табиғаты', 'Б. Кенжебаев', '118', 'Онда жаз жайлау болатын оты, суы көп, шыбын-шіркейі жоқ, қоңырсалқын таулар, тау алаптары бар.'],
  ['Ыстықкөл, тарих', 'Ш. Уәлиханов', '118–119', 'Бұлардың бірсыпырасы (үйсін, қаңлы, керей, найман) арғы заманнан моңғолдар жорығына дейін Жетісу өлкесін (әсіресе Ыстықкөл маңы, Іле, Шу, Талас өзендері бойларын) мекен еткен.'],
  ['«Манас» жыры', 'Ш. Уәлиханов', '120', 'Бұл – өте көлемді жыр, өзі бір энциклопедия. (…) Бұл – дала халқының «Иллиадасы».'],
  ['Ақындық өнер', 'Ш. Уәлиханов', '119', 'Көшпелі рулардың қай-қайсысының болсын бір өзгешелігі – олар өлең-жырға, суырыпсалма ақындыққа шебер келеді.'],
  ['Отаншылдық', 'Ш. Уәлиханов', '121', 'Мен, алдымен, өзімнің қазақ халқымды, онан кейін бүкіл адам баласын сүйемін.'],
  ['Ғалымға баға', 'Н. Веселовский', '109', 'Шоқан күншығысты зерттеу ғылымының жарық жұлдызы болып көрініп еді. Тек жарқ етті де сөнді.']
];
const Bank = {
  card(b, i) { return `<div class="bk-n">Ү${i + 1}</div><div class="bk-tag">${b[0]}</div><blockquote>«${b[3]}»</blockquote><cite>${b[1]} · оқулық, ${b[2]}-бет</cite>`; },
  build() { $('#bank').innerHTML = BANK.map((b, i) => `<div class="bk tilt b${i % 4}" onclick="Bank.open(${i})">${Bank.card(b, i)}</div>`).join(''); },
  open(i) { $('#zoomBox').innerHTML = `<div class="bk big b${i % 4}">${Bank.card(BANK[i], i)}</div><small class="zhint">Жабу үшін кез келген жерді басыңыз</small>`; $('#zoom').classList.add('open'); },
  close() { $('#zoom').classList.remove('open'); }
};
window.Bank = Bank;

/* ---------- 2-тапсырма: топтық жұмыс ---------- */
const GT = [
  ['Саяхатнама «Ыстықкөл жағасында»', 'Шоқанның жолын қайталаған саяхатшы ретінде көл жағасындағы әсеріңді жаз.', 'Ү4 + Ү3', 'Енгізу: «Ыстықкөл маңы ерте заманнан ел қонысы болған. Шоқан былай дейді:» → Ү4 → түсініктеме: көл жағасы — тарихтың куәсі.'],
  ['Виртуалды экскурсия «Арманнан — сапарға»', 'Гид ретінде сыныпты Омбыдан Алатауға дейін «саяхатқа» апар.', 'Ү1 + Ү2', 'Ү1 — сапардың басы (арман), Ү2 — сапардың нәтижесі (күнделік). Гид әр аялдамада үзіндіні енгізіп, түсіндіреді.'],
  ['Газет репортажы «1856 жыл: экспедиция Жетісуда»', '«Дала хабаршысы» газетіне жаңалық жаз: кім, қайда, не көрді?', 'Ү3 + Ү6', 'Тақырып, лид (1 сөйлем), Ү3 — өлке табиғаты, Ү6 — ауылдағы ақындар; «Тілшіміз хабарлайды» стилі.'],
  ['Сұхбат «Жыршының қасында»', 'Журналист пен Шоқанның сұхбаты: Шоқанның жауаптары — оқулықтағы өз сөздері.', 'Ү5 + Ү7', 'Сұрақ: «Манас» жыры туралы не айтасыз?» → Ү5. Сұрақ: «Кімді бәрінен бұрын сүйесіз?» → Ү7. Әр жауаптан кейін журналист түйін жасайды.'],
  ['Кітап буклеті «Ыстықкөл күнделігін оқы!»', 'Оқырманды күнделікті оқуға шақыратын буклет жаса: эпиграф + 3–4 сөйлем.', 'Ү8 эпиграф + Ү2', 'Эпиграф Ү8 мәтіннің басында, авторымен. Ү2 — күнделіктің қалай жазылғанына дәлел. Соңында шақыру сөйлемі.'],
  ['Шоқанға хат «Құрметті Шоқан аға!»', 'Бүгінгі 9-сынып оқушысы ретінде Шоқанға хат жаз: оның сөзіне жауап бер, ол туралы айтылған пікірді келтір.', 'Ү7 + Ү8', 'Қаратпа сөз → Ү7 («Сіз … дедіңіз») → өз ойың → Ү8 (Н. Веселовскийдің бағасы) → алғыс пен уәде. Хат жанрының белгілері: қаратпа, күні, қолтаңба.']
];
const ROLES = ['🔎 Іріктеуші', '✍ Хатшы', '🧐 Редактор', '🎤 Спикер', '⏱ Уақыт сақшысы'];
function gtBuild() {
  const g = groupsNow(), k = g.length || split().k;
  $('#gt5').className = 'gt5 k' + k;
  $('#gt5').innerHTML = GT.slice(0, k).map((t, i) => `<div class="gtc tilt" style="--c:${GROUPS[i].c}"><div class="gtc-img"><img src="assets/img/${GROUPS[i].img}.jpg" alt=""><span>${i + 1}-топ ${GROUPS[i].n}</span></div><b>${t[0]}</b><p>${t[1]}</p><div class="gtc-q">📌 ${t[2]}</div>${g[i] ? `<div class="gtc-m">👥 ${g[i].map(id => esc(Roster.name(id))).join(', ')}</div>` : ''}<a class="gtc-pdf" href="jumys_paraqtary/${GROUPS[i].pdf}" target="_blank" onclick="event.stopPropagation()">📄 ${i + 1}-топ парағы (PDF)</a><div class="key">${t[3]}</div></div>`).join('')
    + `<div class="roles">Рөлдер: ${ROLES.map(r => `<span>${r}</span>`).join('')}<em>Топ саны: ${k} (оны «Топқа бөлу» бетінде өзгертуге болады)</em></div>`;
}

/* ---------- 3-тапсырма: қатесін тап ---------- */
const FIX = [
  ['Н. Веселовский Шоқан күншығысты зерттеу ғылымының жарық жұлдызы болып көрініп еді деп жазады.', 'Тырнақша жоқ', 'Н. Веселовский: «Шоқан күншығысты зерттеу ғылымының жарық жұлдызы болып көрініп еді», – дейді (109-бет).'],
  ['«Мен, алдымен, өзімнің қазақ халқымды, онан кейін бүкіл адам баласын сүйемін» дейді Шоқан.', 'Тыныс белгісі қате', '«Мен, алдымен, өзімнің қазақ халқымды, онан кейін бүкіл адам баласын сүйемін», – дейді Шоқан (121-бет).'],
  ['Ф. Достоевский «Манас» жыры туралы: «Бұл – дала халқының «Иллиадасы», – дейді.', 'Автор қате көрсетілген', 'Бұл — Шоқанның өз сөзі: Ш. Уәлиханов «Манас» жырын «дала халқының «Иллиадасы» деп бағалайды (120-бет).'],
  ['Г. Потанин: «Шоқан Африканы кезуді арман етер еді», – дейді.', 'Дәйексөз бұрмаланған', 'Г. Потанин: «Оқып жүргенде Шоқан Орта Азияны кезуді арман етер еді», – дейді (117-бет). Дәйексөзді өзгертпейміз.']
];
function fixBuild() {
  $('#fixes').innerHTML = FIX.map((f, i) => `<div class="fx" onclick="this.classList.toggle('on')"><span class="fx-n">${i + 1}</span><div><p class="fx-s">${f[0]}</p><div class="key"><b>${f[1]}.</b> ${f[2]}</div></div></div>`).join('');
}

/* ---------- Бекіту тесті ---------- */
const QUIZ = [
  ['Үзіндіні тырнақшаға алып жазамыз.', 'a'],
  ['Дәйексөздің сөздерін өз қалауымызша өзгертуге болады.', 'j', 'өзгертпей аламыз'],
  ['Үзіндінің алынбаған бөлігінің орнына көп нүкте қоямыз: (…)', 'a'],
  ['Дәйексөздің авторын көрсету міндетті емес.', 'j', 'міндетті: авторға құрмет'],
  ['Эпиграф мәтіннің соңына қойылады.', 'j', 'мәтіннің басына'],
  ['Шоқан «Манас» жырын «дала халқының «Иллиадасы» деп бағалаған.', 'a'],
  ['Автор сөзі дәйексөзден кейін келсе: «…», – дейді автор.', 'a'],
  ['«Шоқан … жарық жұлдызы болып көрініп еді» деген сөз Г. Потаниндікі.', 'j', 'Н. Веселовскийдікі (109-бет)']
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
    const list = Roster.list();
    if (!list.length) h += `<tr><td colspan="10" class="jempty">Оқушылар тізімі бос. Есімдерді <b>«Топқа бөлу»</b> бетінде жазыңыз.</td></tr>`;
    list.forEach((s, n) => {
      const r = rowOf(sc, s.id), g = groupOf(s.id), t = total(r);
      h += `<tr data-id="${s.id}"><td>${n + 1}</td><td class="nm">${esc(s.name)}</td><td>${g < 0 ? '—' : `<span class="gchip" style="background:${GROUPS[g].c}">${g + 1} ${GROUPS[g].n}</span>`}</td>`
        + r.map((v, i) => `<td><input type="number" min="0" max="${MAX[i]}" step="0.5" data-t="${i}" value="${v === '' || v == null ? '' : v}" class="${v !== '' && +v === MAX[i] ? 'full' : ''}"></td>`).join('')
        + `<td class="tot">${filled(r) ? numStr(t) : '—'}</td><td>${filled(r) ? `<span class="grade" style="background:${GCOL[grade(t)]}">${grade(t)}</span>` : '—'}</td></tr>`;
    });
    $('#jTable').innerHTML = h;
    $('#jGroupFill').innerHTML = '<b>2-тапсырма топқа:</b>' + GROUPS.slice(0, groupsNow().length).map((G, i) => `<span class="gf" style="background:${G.c}">${i + 1}-топ <input type="number" min="0" max="3" step="0.5" id="gf${i}"><button onclick="Journal.fillGroup(${i})">Қою</button></span>`).join('');
  },
  save(id, t, v) {
    const sc = scores(); const r = rowOf(sc, id);
    if (v === '' || v == null || isNaN(+v)) r[t] = ''; else r[t] = Math.max(0, Math.min(MAX[t], Math.round(+v * 2) / 2));
    sc[id] = r; Store.set(K.scores, sc); return r;
  },
  fillGroup(i) {
    const v = $('#gf' + i).value; if (v === '') return toast('Алдымен балды жазыңыз');
    (groupsNow()[i] || []).forEach(id => Journal.save(id, 1, v.replace(',', '.')));
    Journal.render(); Bars.render(); toast(`${i + 1}-топ мүшелеріне 2-тапсырмаға балл қойылды`);
  },
  rows() {
    const sc = scores();
    return Roster.list().map((s, n) => { const r = rowOf(sc, s.id), t = total(r), g = groupOf(s.id); return [n + 1, s.name, g < 0 ? '' : `${g + 1}-топ ${GROUPS[g].n}`, ...r.map(v => v === '' ? '' : numStr(v)), filled(r) ? numStr(t) : '', filled(r) ? grade(t) : '']; });
  },
  header() { return ['№', 'Оқушы', 'Топ', ...TASKS.map((t, i) => `${t} ${TASKN[i]} (${MAX[i]} балл)`), 'Барлығы (10 балл)', 'Баға']; },
  metaLine() { const m = Store.get(K.meta, {}); return `Ш. Уәлиханов «Ыстықкөл күнделігі» (2-сабақ) · ${m.subj || 'Қазақ әдебиеті'} · Сынып: ${m.cls || '—'} · Күні: ${m.date || new Date().toISOString().slice(0, 10)}`; },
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
    a.download = `Ystyqkol_kundeligi_bagalau_${(Store.get(K.meta, {}).date || new Date().toISOString().slice(0, 10))}.csv`;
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
    const sc = scores();
    const gs = groupsNow();
    if (!gs.length) { $('#bars').innerHTML = '<div class="gempty">Топтар әлі құрылған жоқ.</div>'; return; }
    $('#bars').innerHTML = gs.map((ids, i) => {
      const rs = ids.map(id => rowOf(sc, id)).filter(filled), avg = rs.length ? rs.reduce((a, r) => a + total(r), 0) / rs.length : 0;
      return `<div class="bar"><div class="bv" style="color:${GROUPS[i].c}">${rs.length ? avg.toFixed(1).replace('.', ',') : '—'}</div><div class="bb" style="height:${Math.max(6, avg * 34)}px;background:linear-gradient(180deg,${GROUPS[i].c}bb,${GROUPS[i].c})"></div><div class="bl">${GROUPS[i].emb} ${i + 1}-топ<br>${GROUPS[i].n}</div><div class="bs">бағаланғаны: ${rs.length}/${ids.length}</div></div>`;
    }).join('');
  }
};

/* ---------- Бет ауысқандағы әрекеттер ---------- */
const Hooks = {
  enter(n, prev) {
    const t = pages[n].dataset.title;
    const v = $('#vid'); if (v && !v.paused && !t.startsWith('Бейнежазба')) v.pause();
    if (t === 'Бағалау') Bars.render();
  }
};

/* ---------- Іске қосу ---------- */
$$('.f-front').forEach(f => { const w = document.createElement('div'); w.className = 'f-txt'; Array.from(f.childNodes).filter(n => !(n.nodeType === 1 && n.tagName === 'SPAN')).forEach(n => w.appendChild(n)); f.appendChild(w); });
$('#roster').value = Roster.text(); Groups.renderK();
App.build(); Groups.render(); Mood.build(); Bank.build(); gtBuild(); fixBuild(); Quiz.build(); Bars.render();
pages[0].classList.add('active'); App.ui(); StageTimer.reset(); fit();

// Диск жүктелу анимациясы + суреттерді алдын ала жүктеу
const imgs = ['shokan_portret_tus', 'shokan_multfilm', 'kadr16', 'kadr1', 'kadr5', 'kadr7', 'kadr8', 'kadr11', 'kadr12', 'kadr14'];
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
