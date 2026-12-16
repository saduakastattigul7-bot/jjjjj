/* «Еңлік-Кебек» электронды оқулық-сабағының логикасы */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* сақтау мүмкін емес */ } }
  };
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 2200); }

  /* ---------------- Сынып құрамы (тек есімдер) ---------------- */
  const GROUPS = [
    { id: 1, name: '«Би сөзі»', focus: 'Кеңгірбай би', char: 'kengirbai', c: '#4E8B5A', cl: '#E6F4E3', members: ['Али', 'Хадиа', 'Бекислам', 'Ақерке', 'Бағдәулет', 'Ясмин', 'Нұрали'] },
    { id: 2, name: '«Ер Кебек»', focus: 'Кебек', char: 'kebek', c: '#2A6F97', cl: '#DDF2FB', members: ['Ади', 'Рамина', 'Ерислам', 'Айзере', 'Расул', 'Айару', 'Маржан'] },
    { id: 3, name: '«Ару Еңлік»', focus: 'Еңлік', char: 'enlik', c: '#A8334F', cl: '#FFE8EE', members: ['Аңсар Е.', 'Аяла', 'Әділет', 'Еркеназ', 'Әрсен', 'Айша', 'Ілия'] },
    { id: 4, name: '«Ақын үні»', focus: 'Автор — Шәкәрім', char: 'shakarim', c: '#C9A227', cl: '#FFF4D2', members: ['Аңсар Қ.', 'Аруна', 'Нұрислам', 'Әдемі', 'Дарын', 'Балдаурен', 'Інжу'] }
  ];
  const STUDENTS = []; GROUPS.forEach(g => g.members.forEach(n => STUDENTS.push({ name: n, g: g.id })));
  STUDENTS.sort((a, b) => a.name.localeCompare(b.name, 'kk'));
  const TASKS = [
    { k: 't1', short: '1-т.', title: 'Үй жұмысы', max: 1 },
    { k: 't2', short: '2-т.', title: 'Топтық', max: 3 },
    { k: 't3', short: '3-т.', title: 'Жұптық', max: 2 },
    { k: 't4', short: '4-т.', title: 'Жеке', max: 3 },
    { k: 't5', short: '5-т.', title: 'Бекіту', max: 1 }
  ];
  const gById = (id) => GROUPS.find(g => g.id === id);

  /* ---------------- Беттер мен навигация ---------------- */
  const pages = $$('.page');
  const order = pages.map(p => p.id);
  let cur = 0, busy = false;

  // Өрнек пен кейіпкерлерді орналастыру
  $$('[data-orn]').forEach(e => e.innerHTML = Art.ornament('#C9A227', 400));
  $$('[data-char]').forEach(e => e.innerHTML = Art.character(e.dataset.char));
  $$('[data-chars]').forEach(e => e.innerHTML = e.dataset.chars.split(',').map(k => `<div>${Art.character(k)}</div>`).join(''));

  // Бет нөмірлері
  pages.forEach((p, i) => { if (i > 0) { const n = document.createElement('div'); n.className = 'page-num'; n.textContent = `— ${i} —`; p.appendChild(n); } });

  // Мазмұны (мәзір және бет)
  const tocInfo = {
    info: 'Тақырып, мақсаттар, критерийлер', hw: '1 балл', group: '3 балл', pair: '2 балл', solo: '3 балл', game: '1 балл'
  };
  const menu = $('#menu'), tocList = $('#tocList');
  pages.forEach((p, i) => {
    if (p.id === 'cover') return;
    const a = document.createElement('a'); a.href = '#' + p.id; a.dataset.idx = i;
    a.innerHTML = `<span class="n">${i}</span><span>${p.dataset.title}</span>`; menu.appendChild(a);
    if (p.id !== 'toc') {
      const b = document.createElement('button'); b.className = 'toc-item'; b.dataset.idx = i;
      b.innerHTML = `<span class="n">${i}</span><span><b>${p.dataset.title}</b><small>${p.dataset.stage}${tocInfo[p.id] ? ' · ' + tocInfo[p.id] : ''}</small></span>`;
      tocList.appendChild(b);
    }
  });
  const jl = document.createElement('a'); jl.href = '#journal'; jl.innerHTML = '<span class="n">✎</span><span>Электронды журнал</span>'; menu.appendChild(jl);
  const jb = document.createElement('button'); jb.className = 'toc-item journal-link'; jb.dataset.act = 'journal';
  jb.innerHTML = '<span class="n">✎</span><span><b>Электронды журнал</b><small>Кез келген беттен ашылады · J пернесі</small></span>'; tocList.appendChild(jb);

  function updateChrome() {
    const p = pages[cur];
    document.body.classList.toggle('on-cover', p.id === 'cover');
    $('#tb-stage').textContent = p.dataset.stage || '';
    $('#tb-page').textContent = p.dataset.title || '';
    $$('#menu a').forEach(a => a.classList.toggle('cur', +a.dataset.idx === cur));
    if (location.hash.slice(1) !== p.id) history.replaceState(null, '', '#' + p.id);
    const v = $('#lessonVideo'); if (v && p.id !== 'video' && !v.paused) v.pause();
  }

  function go(idx, instant) {
    idx = Math.max(0, Math.min(pages.length - 1, idx));
    if (idx === cur || busy) return;
    const from = pages[cur], to = pages[idx], fwd = idx > cur;
    closeMenu();
    if (instant || from.id === 'cover') {
      from.classList.remove('active'); to.classList.add('active'); cur = idx; updateChrome(); to.querySelector('.sheet') && (to.querySelector('.sheet').scrollTop = 0); return;
    }
    busy = true;
    to.classList.add('active');
    from.classList.add(fwd ? 'flip-out-next' : 'flip-out-prev');
    to.classList.add(fwd ? 'flip-in-next' : 'flip-in-prev');
    if (to.id === 'cover') { resetCover(); }
    const sheet = to.querySelector('.sheet'); if (sheet) sheet.scrollTop = 0;
    setTimeout(() => {
      from.classList.remove('active', 'flip-out-next', 'flip-out-prev');
      to.classList.remove('flip-in-next', 'flip-in-prev');
      busy = false;
    }, 520);
    cur = idx; updateChrome();
  }
  const goId = (id) => { const i = order.indexOf(id); if (i >= 0) go(i); };

  // Мұқабаны ашу
  function resetCover() { $('#bcover').classList.remove('opening'); $('#book3d').classList.remove('open'); }
  function openBook() {
    if (busy) return; busy = true;
    $('#book3d').classList.add('open'); $('#bcover').classList.add('opening');
    setTimeout(() => { busy = false; go(order.indexOf('toc'), true); }, 1250);
  }
  $('#openBook').addEventListener('click', openBook);
  $('#book3d').addEventListener('click', openBook);

  // Батырмалар
  function closeMenu() { menu.classList.remove('open'); }
  function fullscreen() {
    const d = document, el = d.documentElement;
    try {
      if (!d.fullscreenElement && !d.webkitFullscreenElement) { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(() => {}); }
      else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    } catch (e) { toast('Толық экран үшін F11 пернесін басыңыз'); }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (t) {
      const a = t.dataset.act;
      if (a === 'home') go(0);
      else if (a === 'prev') go(cur - 1);
      else if (a === 'next') go(cur + 1);
      else if (a === 'menu') { menu.classList.toggle('open'); e.stopPropagation(); return; }
      else if (a === 'journal') openJournal();
      else if (a === 'fs') fullscreen();
      return;
    }
    const m = e.target.closest('#menu a');
    if (m) { e.preventDefault(); if (m.getAttribute('href') === '#journal') { closeMenu(); openJournal(); } else go(+m.dataset.idx); return; }
    const ti = e.target.closest('.toc-item[data-idx]'); if (ti) { go(+ti.dataset.idx); return; }
    if (!e.target.closest('.menu-pop')) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input,textarea,select')) return;
    if ($('#journal').classList.contains('open')) { if (e.key === 'Escape') closeJournal(); return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (pages[cur].id === 'cover') openBook(); else go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key.toLowerCase() === 'f' || e.key.toLowerCase() === 'а') fullscreen();
    else if (e.key.toLowerCase() === 'j' || e.key.toLowerCase() === 'о') openJournal();
    else if (e.key.toLowerCase() === 'm' || e.key.toLowerCase() === 'ь') menu.classList.toggle('open');
    else if (e.key === 'Escape') closeMenu();
  });
  // Сенсорлы тақтада сырғыту
  let sx = null; document.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 120 && !e.target.closest('.j-panel,.seq-track,.sort-bins,video')) go(cur + (dx < 0 ? 1 : -1)); sx = null; });

  /* ---------------- Сағат пен күнтізбе ---------------- */
  const MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
  const WD = ['жексенбі', 'дүйсенбі', 'сейсенбі', 'сәрсенбі', 'бейсенбі', 'жұма', 'сенбі'];
  const ticks = $('.c-ticks'); if (ticks) for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; ticks.insertAdjacentHTML('beforeend', `<line x1="${60 + Math.sin(a) * 46}" y1="${60 - Math.cos(a) * 46}" x2="${60 + Math.sin(a) * (i % 3 ? 50 : 52)}" y2="${60 - Math.cos(a) * (i % 3 ? 50 : 52)}"/>`); }
  function tick() {
    const d = new Date(), h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    const rot = (el, deg) => el && el.setAttribute('transform', `rotate(${deg} 60 60)`);
    rot($('.c-h'), (h % 12) * 30 + m * .5); rot($('.c-m'), m * 6 + s * .1); rot($('.c-s'), s * 6);
    $('.clock-digital').textContent = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    $('.clock-date').textContent = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ж., ${WD[d.getDay()]}`;
    $('.cal-day').textContent = d.getDate(); $('.cal-month').textContent = MONTHS[d.getMonth()]; $('.cal-wd').textContent = WD[d.getDay()];
  }
  tick(); setInterval(tick, 1000);

  /* ---------------- «Иә» ойыны ---------------- */
  const YES = ['Сабақтың мақсатына жетеміз бе?', 'Бүгінгі сабаққа белсене қатысамыз ба?', 'Көңіл-күйіміз жақсы бола ма?', 'Топтық, жұптық, өздік тапсырмаларды жүйелі орындаймыз ба?', 'Бір-бірімізге құрмет көрсетеміз бе?'];
  const yg = $('#yesGrid');
  YES.forEach((q, i) => {
    const b = document.createElement('button'); b.className = 'yes-card';
    b.innerHTML = `<div class="yes-in"><div class="yes-f"><span class="num">${i + 1}</span>${q}</div><div class="yes-b"><b>ИӘ!</b><span>👏</span></div></div>`;
    b.addEventListener('click', () => { b.classList.toggle('on'); if (b.classList.contains('on')) chime(520 + i * 80); $('#yesDone').classList.toggle('show', $$('.yes-card.on').length === YES.length); });
    yg.appendChild(b);
  });

  /* ---------------- Дыбыс ---------------- */
  let actx = null;
  function chime(f, d = .25, type = 'sine') {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, actx.currentTime); g.gain.exponentialRampToValueAtTime(.25, actx.currentTime + .02); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + d + .05);
    } catch (e) { /* дыбыссыз */ }
  }
  const bell = () => { chime(880, .5); setTimeout(() => chime(660, .6), 220); setTimeout(() => chime(990, .8), 480); };

  /* ---------------- Топтар ---------------- */
  const gg = $('#groupsGrid');
  GROUPS.forEach(g => {
    const d = document.createElement('div'); d.className = 'group-card'; d.style.setProperty('--gc', g.c); d.style.setProperty('--gcl', g.cl);
    d.innerHTML = `<div class="g-top"><div class="g-av">${Art.character(g.char)}</div><div><div class="g-sub">${g.id}-топ</div><h3>${g.name}</h3><div class="g-sub">Тұлға: ${g.focus}</div></div></div><ul>${g.members.map(m => `<li>${m}</li>`).join('')}</ul>`;
    gg.appendChild(d);
  });

  /* ---------------- Топтық тапсырма карточкалары ---------------- */
  const GT = {
    1: ['Кеңгірбай бидің сөзі мен шешімі қандай сөздер арқылы берілген?', 'Оның ел мен ру алдындағы жауапкершілігі тілде қалай көрінеді?', 'Автор биге қалай баға береді?'],
    2: ['Кебектің ерлігі мен мінезі қандай сөздермен суреттелген?', 'Еңлікке деген сезімі диалогта қалай көрінеді?', 'Кебек пен ел ақсақалдарының қарым-қатынасы қандай?'],
    3: ['Еңліктің портреті қандай көркемдегіш құралдар арқылы жасалған?', 'Еңліктің батылдығы оның сөзінен қалай байқалады?', 'Автор Еңлікке қалай қарайды?'],
    4: ['Кіріспедегі тарихи деректер не туралы? (103-б., 2-тапсырма)', 'Автордың кейіпкерлерге жанашырлығын білдіретін сөздерді табыңдар.', 'Ақын қатыгездікті қалай айыптайды?']
  };
  const gt = $('#gtaskGrid');
  GROUPS.forEach(g => {
    const d = document.createElement('div'); d.className = 'gtask'; d.style.setProperty('--gc', g.c);
    d.innerHTML = `<h3><span class="dot"></span>${g.id}-топ ${g.name}</h3><div class="who">Тұлға: ${g.focus}</div><ul>${GT[g.id].map(x => `<li>${x}</li>`).join('')}</ul>`;
    gt.appendChild(d);
  });

  /* ---------------- Дескриптор кестелері ---------------- */
  $$('.descr').forEach(el => {
    const rows = JSON.parse(el.dataset.descr); const sum = rows.reduce((a, r) => a + r[1], 0);
    el.innerHTML = `<table><thead><tr><th>Дескриптор</th><th>Балл</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}<tr class="tot"><td>Барлығы</td><td>${sum}</td></tr></tbody></table>${el.dataset.assess ? `<div class="assess">${el.dataset.assess}</div>` : ''}`;
  });

  /* ---------------- Таймерлер ---------------- */
  $$('.timer').forEach(el => {
    let total = +el.dataset.timer, left = total, iv = null;
    el.innerHTML = `<span>⏱</span><span class="t-disp"></span><button data-t="start">▶ Бастау</button><button data-t="reset">↺</button><button data-t="m">−1 мин</button><button data-t="p">+1 мин</button><div class="t-bar"><i></i></div>`;
    const disp = $('.t-disp', el), bar = $('.t-bar i', el), sb = $('[data-t=start]', el);
    const draw = () => { disp.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; bar.style.width = (left / total * 100) + '%'; };
    const stop = () => { clearInterval(iv); iv = null; sb.textContent = '▶ Бастау'; };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'start') {
        if (iv) { stop(); return; }
        if (left <= 0) left = total; el.classList.remove('done'); sb.textContent = '⏸ Тоқтату';
        iv = setInterval(() => { left--; draw(); if (left <= 0) { stop(); el.classList.add('done'); bell(); } }, 1000);
      } else if (t === 'reset') { stop(); left = total; el.classList.remove('done'); }
      else if (t === 'm') { total = Math.max(60, total - 60); left = Math.min(left, total); }
      else if (t === 'p') { total += 60; left += 60; }
      draw();
    });
    draw();
  });

  /* ---------------- 1-тапсырма: Оқиғалар тізбегі ---------------- */
  const EVENTS = [
    'Тобықты мен Найман арасында ескі араздық бар.',
    'Кебек пен Еңлік бір-бірін ұнатып, ғашық болады.',
    'Ру намысы мен ескі салт екі жастың қосылуына кедергі болады.',
    'Еңлік пен Кебек елден жырақ кетіп, тауда оңаша өмір сүреді.',
    'Найман жағы кек қайтаруды талап етіп, соғыс қаупі туады.',
    'Би шешімімен Еңлік пен Кебек жазаға кесіледі.'
  ];
  const pool = $('#seqPool'), track = $('#seqTrack');
  function seqInit() {
    pool.innerHTML = ''; track.innerHTML = ''; $('#seqMsg').textContent = '';
    for (let i = 0; i < 6; i++) { const s = document.createElement('div'); s.className = 'slot'; s.dataset.n = i + 1; track.appendChild(s); }
    const idx = [3, 0, 5, 1, 4, 2];
    idx.forEach(i => { const b = document.createElement('button'); b.className = 'ev'; b.dataset.i = i; b.textContent = EVENTS[i]; pool.appendChild(b); });
  }
  pool.addEventListener('click', (e) => {
    const b = e.target.closest('.ev'); if (!b) return;
    const slot = $$('.slot', track).find(s => !s.firstChild); if (!slot) return;
    slot.appendChild(b); slot.classList.remove('ok', 'bad'); chime(600);
  });
  track.addEventListener('click', (e) => {
    const b = e.target.closest('.ev'); if (!b) return;
    b.parentElement.classList.remove('ok', 'bad'); pool.appendChild(b);
  });
  $('#seqCheck').addEventListener('click', () => {
    const slots = $$('.slot', track); let ok = 0, filled = 0;
    slots.forEach((s, i) => { s.classList.remove('ok', 'bad'); const b = s.firstChild; if (!b) return; filled++; if (+b.dataset.i === i) { ok++; s.classList.add('ok'); } else s.classList.add('bad'); });
    const m = $('#seqMsg');
    if (ok === 6) { m.textContent = '★ Керемет! Оқиғалар дұрыс ретпен орналасты.'; m.className = 'msg ok'; bell(); }
    else { m.textContent = `Дұрыс: ${ok} / 6${filled < 6 ? ' (барлық орынды толтырыңдар)' : ''}`; m.className = 'msg bad'; }
  });
  $('#seqReset').addEventListener('click', seqInit);
  seqInit();

  /* ---------------- 3-тапсырма: Құндылықтарды сұрыптау ---------------- */
  const WORDS = [['мал-мүлік', 'm'], ['махаббат', 'r'], ['жер мен жайылым', 'm'], ['адалдық', 'r'], ['қалың мал', 'm'], ['ар-ождан', 'r'], ['құн (айып) төлеу', 'm'], ['серт, уәде', 'r'], ['жасау, киіз үй', 'm'], ['ел бірлігі', 'r'], ['сәйгүлік ат', 'm'], ['еркіндік', 'r']];
  const sp = $('#sortPool'); let selW = null;
  function sortInit() {
    sp.innerHTML = ''; $$('.bin-body').forEach(b => b.innerHTML = ''); $('#sortMsg').textContent = ''; selW = null;
    WORDS.forEach(([w, t]) => { const b = document.createElement('button'); b.className = 'wcard'; b.textContent = w; b.dataset.t = t; sp.appendChild(b); });
  }
  document.addEventListener('click', (e) => {
    const w = e.target.closest('#pair .wcard');
    if (w) { e.stopPropagation(); if (w.parentElement.classList.contains('bin-body')) { if (selW && selW !== w) { selW.classList.remove('sel'); w.parentElement.appendChild(selW); selW = null; chime(640); return; } w.classList.remove('ok', 'bad', 'sel'); sp.appendChild(w); selW = null; return; } $$('#pair .wcard').forEach(x => x.classList.remove('sel')); selW = w; w.classList.add('sel'); return; }
    const bin = e.target.closest('#pair .bin');
    if (bin && selW) { selW.classList.remove('sel'); $('.bin-body', bin).appendChild(selW); selW = null; chime(640); }
  });
  $('#sortCheck').addEventListener('click', () => {
    let ok = 0, n = 0;
    $$('.bin').forEach(bin => $$('.wcard', bin).forEach(w => { n++; const good = w.dataset.t === bin.dataset.bin; w.classList.toggle('ok', good); w.classList.toggle('bad', !good); if (good) ok++; }));
    const m = $('#sortMsg');
    if (ok === WORDS.length) { m.textContent = '★ Барлығы дұрыс! Енді екі заманды салыстырайық.'; m.className = 'msg ok'; bell(); }
    else { m.textContent = `Дұрыс: ${ok} / ${WORDS.length}${n < WORDS.length ? ' (барлық карточканы орналастырыңдар)' : ''}`; m.className = 'msg bad'; }
  });
  $('#sortReset').addEventListener('click', sortInit);
  sortInit();

  /* ---------------- ЕББҚ: сәйкестендіру ---------------- */
  const SEN = [['kebek', 'Кебек'], ['kengirbai', 'Кеңгірбай би'], ['enlik', 'Еңлік']];
  const sm = $('#senMatch'); let selPic = null;
  sm.innerHTML = SEN.map(([k]) => `<button class="sm-pic" data-k="${k}">${Art.character(k)}<span class="sm-name"></span></button>`).join('') +
    `<div class="sm-names">${[...SEN].sort().map(([k, n]) => `<button class="wcard" data-k="${k}">${n}</button>`).join('')}</div>`;
  sm.addEventListener('click', (e) => {
    const p = e.target.closest('.sm-pic'); if (p) { $$('.sm-pic', sm).forEach(x => x.classList.remove('sel')); p.classList.add('sel'); selPic = p; return; }
    const n = e.target.closest('.sm-names .wcard'); if (!n || !selPic) return;
    const ok = n.dataset.k === selPic.dataset.k; const lab = $('.sm-name', selPic);
    lab.textContent = ok ? '✔ ' + n.textContent : '✖ қайта байқап көр'; lab.style.color = ok ? '' : '#B23A3A';
    if (ok) { chime(700); selPic.classList.remove('sel'); selPic = null; } else chime(220, .3, 'triangle');
  });
  $$('.word-cloud span').forEach(s => s.addEventListener('click', () => s.classList.toggle('on')));
  $('#senBtn').addEventListener('click', () => { const p = $('#senPanel'); p.classList.toggle('open'); if (p.classList.contains('open')) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

  /* ---------------- 5-тапсырма: Алтын құмсағат ---------------- */
  const CLUES = [
    ['Тобықты елінің беделді биі, тарихта болған тұлға. Ел тыныштығы үшін ауыр шешім шығарды.', 'Кеңгірбай би'],
    ['Найман елінің ақылды, өр мінезді, сұлу қызы.', 'Еңлік'],
    ['Тобықты елінің өжет те ер жүрек жігіті.', 'Кебек'],
    ['Бұл оқиғаны ел аузынан естіп, дастан етіп жазған ақын.', 'Шәкәрім Құдайбердіұлы'],
    ['Осы оқиға негізінде тұңғыш пьесасын жазған жазушы.', 'Мұхтар Әуезов'],
    ['Оқиға болған таулы өңір.', 'Шыңғыстау'],
    ['Дастан 1912 жылы басылып шыққан қала.', 'Семей'],
    ['Екі жастың махаббатына кедергі болған екі ел.', 'Тобықты мен Найман']
  ];
  let ci = 0, hgLeft = 20, hgIv = null;
  const HG = 20;
  function drawHG() { $('#hgBox').innerHTML = Art.hourglass(hgLeft / HG); const t = $('#hgTime'); t.textContent = hgLeft; t.classList.toggle('end', hgLeft === 0); }
  function showClue() { $('#clueNum').textContent = `${ci + 1} / ${CLUES.length}`; $('#clueText').textContent = CLUES[ci][0]; const a = $('#clueAns'); a.textContent = '➜ ' + CLUES[ci][1]; a.classList.remove('show'); stopHG(); hgLeft = HG; drawHG(); }
  function stopHG() { clearInterval(hgIv); hgIv = null; $('#hgBox').classList.remove('run'); $('#hgStart').textContent = '⏳ Бастау'; }
  $('#hgStart').addEventListener('click', () => {
    if (hgIv) { stopHG(); return; }
    if (hgLeft <= 0) hgLeft = HG;
    $('#hgBox').classList.add('run'); $('#hgStart').textContent = '⏸ Тоқтату';
    hgIv = setInterval(() => { hgLeft--; drawHG(); if (hgLeft <= 3 && hgLeft > 0) chime(440, .12); if (hgLeft <= 0) { stopHG(); bell(); $('#clueAns').classList.add('show'); } }, 1000);
  });
  $('#hgShow').addEventListener('click', () => { $('#clueAns').classList.add('show'); stopHG(); });
  $('#clueNext').addEventListener('click', () => { ci = (ci + 1) % CLUES.length; showClue(); });
  $('#cluePrev').addEventListener('click', () => { ci = (ci - 1 + CLUES.length) % CLUES.length; showClue(); });
  showClue();
  let scores = store.get('ek-game', [0, 0, 0, 0]);
  function drawScores() {
    $('#scoreBoard').innerHTML = GROUPS.map((g, i) => `<div class="sc-row"><span class="dot" style="width:14px;height:14px;border-radius:50%;background:${g.c}"></span><span class="nm">${g.name}</span><button data-s="${i}" data-d="-1">−</button><span class="v">${scores[i]}</span><button data-s="${i}" data-d="1">+</button></div>`).join('');
  }
  $('#scoreBoard').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.s; scores[i] = Math.max(0, scores[i] + +b.dataset.d); store.set('ek-game', scores); drawScores(); if (+b.dataset.d > 0) chime(780); });
  $('#scoreReset').addEventListener('click', () => { scores = [0, 0, 0, 0]; store.set('ek-game', scores); drawScores(); });
  drawScores();

  /* ---------------- Рефлексия ---------------- */
  let refl = store.get('ek-refl', { 1: 0, 2: 0, 3: 0 });
  const drawRefl = () => $$('.lvl').forEach(b => $('em', b).textContent = refl[b.dataset.lvl]);
  $$('.lvl').forEach(b => b.addEventListener('click', () => { refl[b.dataset.lvl]++; store.set('ek-refl', refl); drawRefl(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); chime(500 + b.dataset.lvl * 120); }));
  $('#reflReset').addEventListener('click', () => { refl = { 1: 0, 2: 0, 3: 0 }; store.set('ek-refl', refl); drawRefl(); });
  drawRefl();

  /* ---------------- Видео ---------------- */
  const vid = $('#lessonVideo');
  vid.addEventListener('error', () => $('.video-box').classList.add('missing'));

  /* ---------------- Электронды журнал ---------------- */
  const JKEY = 'enlik-kebek-8g-journal-v1';
  let J = store.get(JKEY, null);
  if (!J) { J = { scores: {}, sen: {} }; }
  const save = () => { J.updated = new Date().toISOString(); store.set(JKEY, J); };
  const total = (n) => TASKS.reduce((a, t) => a + (J.scores[n] && J.scores[n][t.k] != null ? J.scores[n][t.k] : 0), 0);
  const level = (s) => s >= 8 ? ['Жоғары', 'lvl-h'] : s >= 5 ? ['Орта', 'lvl-m'] : ['Төмен', 'lvl-l'];
  const filled = (n) => TASKS.some(t => J.scores[n] && J.scores[n][t.k] != null);
  const GF = $('#jFilter'); GROUPS.forEach(g => GF.insertAdjacentHTML('beforeend', `<option value="${g.id}">${g.id}-топ ${g.name}</option>`));

  function renderJournal() {
    const f = +GF.value; const tbl = $('#jTable');
    let h = `<thead><tr><th>№</th><th style="text-align:left">Оқушы</th><th>Топ</th><th title="Ерекше білім беруді қажет ететін оқушы">ЕББҚ</th>${TASKS.map(t => `<th>${t.short} ${t.title}<small>макс. ${t.max} б</small></th>`).join('')}<th>Жиыны<small>/ 10</small></th><th>Деңгей</th></tr></thead><tbody>`;
    let i = 0;
    GROUPS.filter(g => !f || g.id === f).forEach(g => {
      h += `<tr class="grp-row" style="--gcl:${g.cl}"><td colspan="${6 + TASKS.length}">${g.id}-топ ${g.name} · ${g.focus}<span class="grp-set">2-тапсырма балын бүкіл топқа: ${[0, 1, 2, 3].map(v => `<button data-gset="${g.id}" data-v="${v}">${v}</button>`).join('')}</span></td></tr>`;
      STUDENTS.filter(s => s.g === g.id).forEach(s => {
        i++; const sc = J.scores[s.name] || {}; const tt = total(s.name); const lv = level(tt);
        h += `<tr><td>${i}</td><td class="nm">${s.name}</td><td><span class="grp-tag" style="--gcl:${g.cl}">${g.id}</span></td><td><button class="sen-tog ${J.sen[s.name] ? 'on' : ''}" data-sen="${s.name}">${J.sen[s.name] ? 'ЕББҚ' : '—'}</button></td>` +
          TASKS.map(t => `<td><span class="sc">${Array.from({ length: t.max + 1 }, (_, v) => `<button class="${sc[t.k] === v ? 'on' + (v === 0 ? ' z' : '') : ''}" data-n="${s.name}" data-k="${t.k}" data-v="${v}">${v}</button>`).join('')}</span></td>`).join('') +
          `<td class="tot">${filled(s.name) ? tt : '—'}</td><td>${filled(s.name) ? `<span class="lvl-tag ${lv[1]}">${lv[0]}</span>` : ''}</td></tr>`;
      });
    });
    tbl.innerHTML = h + '</tbody>';
    const d = new Date(); const done = STUDENTS.filter(s => filled(s.name));
    const avg = done.length ? (done.reduce((a, s) => a + total(s.name), 0) / done.length).toFixed(1) : '—';
    $('#jMeta').textContent = `«Еңлік-Кебек» дастанындағы тарихи тұлғалар · ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ж.` + (J.updated ? ` · соңғы сақталуы ${new Date(J.updated).toLocaleTimeString('kk-KZ', { hour: '2-digit', minute: '2-digit' })}` : '');
    const cnt = { h: 0, m: 0, l: 0 }; done.forEach(s => { const t = total(s.name); if (t >= 8) cnt.h++; else if (t >= 5) cnt.m++; else cnt.l++; });
    $('#jFoot').innerHTML = `<span>Бағаланғаны: <b>${done.length} / ${STUDENTS.length}</b></span><span>Орташа балл: <b>${avg}</b></span><span>Жоғары (8–10): <b>${cnt.h}</b></span><span>Орта (5–7): <b>${cnt.m}</b></span><span>Төмен (0–4): <b>${cnt.l}</b></span>`;
  }
  $('#jTable').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sen) { J.sen[b.dataset.sen] = !J.sen[b.dataset.sen]; save(); renderJournal(); return; }
    if (b.dataset.gset) { const g = +b.dataset.gset, v = +b.dataset.v; STUDENTS.filter(s => s.g === g).forEach(s => { J.scores[s.name] = J.scores[s.name] || {}; J.scores[s.name].t2 = v; }); save(); renderJournal(); toast(`${g}-топқа 2-тапсырма бойынша ${v} балл қойылды`); return; }
    const n = b.dataset.n, k = b.dataset.k, v = +b.dataset.v; if (!n) return;
    J.scores[n] = J.scores[n] || {};
    if (J.scores[n][k] === v) delete J.scores[n][k]; else J.scores[n][k] = v;
    save(); renderJournal();
  });
  GF.addEventListener('change', renderJournal);

  function rowsForExport() {
    const head = ['№', 'Оқушы', 'Топ', 'ЕББҚ', ...TASKS.map(t => `${t.short} ${t.title} (${t.max})`), 'Жиыны (10)', 'Деңгей'];
    const rows = [head]; let i = 0;
    GROUPS.forEach(g => STUDENTS.filter(s => s.g === g.id).forEach(s => {
      i++; const sc = J.scores[s.name] || {}; const f = filled(s.name);
      rows.push([i, s.name, `${g.id}-топ ${g.name.replace(/[«»]/g, '')}`, J.sen[s.name] ? 'иә' : '', ...TASKS.map(t => sc[t.k] != null ? sc[t.k] : ''), f ? total(s.name) : '', f ? level(total(s.name))[0] : '']);
    }));
    return rows;
  }
  $('#jCopy').addEventListener('click', async () => {
    const txt = rowsForExport().map(r => r.join('\t')).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Кесте көшірілді — Excel-ге немесе Kundelik-ке қойыңыз (Ctrl+V)'); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast('Кесте көшірілді (Ctrl+V)'); }
  });
  $('#jCsv').addEventListener('click', () => {
    const esc = (v) => { v = String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const csv = '﻿' + rowsForExport().map(r => r.map(esc).join(';')).join('\r\n');
    const d = new Date(); const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `8G_Enlik-Kebek_journal_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); toast('CSV файлы жүктелді — Excel-де ашылады');
  });
  $('#jPrint').addEventListener('click', () => { document.body.classList.add('printing-journal'); window.print(); setTimeout(() => document.body.classList.remove('printing-journal'), 500); });
  let resetArm = null;
  $('#jReset').addEventListener('click', () => {
    const b = $('#jReset');
    if (!resetArm) { b.textContent = '⚠ Растау: тағы басыңыз'; toast('Барлық балды өшіру үшін «Тазалау» батырмасын тағы бір рет басыңыз'); resetArm = setTimeout(() => { resetArm = null; b.textContent = '✖ Тазалау'; }, 4000); return; }
    clearTimeout(resetArm); resetArm = null; b.textContent = '✖ Тазалау';
    J = { scores: {}, sen: J.sen }; save(); renderJournal(); toast('Журнал тазаланды');
  });
  function openJournal() { closeMenu(); renderJournal(); $('#journal').classList.add('open'); $('#journal').setAttribute('aria-hidden', 'false'); }
  function closeJournal() { $('#journal').classList.remove('open'); $('#journal').setAttribute('aria-hidden', 'true'); }
  $('#jClose').addEventListener('click', closeJournal);
  $('#journal').addEventListener('click', (e) => { if (e.target.id === 'journal') closeJournal(); });
  window.addEventListener('storage', (e) => { if (e.key === JKEY) { J = store.get(JKEY, J); if ($('#journal').classList.contains('open')) renderJournal(); } });

  /* ---------------- Бастау ---------------- */
  const startId = location.hash.slice(1);
  if (startId === 'journal') openJournal();
  else if (startId && order.includes(startId) && startId !== 'cover') go(order.indexOf(startId), true);
  updateChrome();
})();
