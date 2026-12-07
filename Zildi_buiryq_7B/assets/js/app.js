/* «Зілді бұйрық» электронды оқулық-сабағы: навигация, журнал, ойындар, бейне ойнатқыш */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }

  /* ---------------- Сақтау ---------------- */
  var KEY = 'zildi-buiryq-7b-v1';
  var STUDENTS = ['Ақылбек', 'Рамазан', 'Бақыт', 'Али', 'Алау', 'Алихан', 'Нұрасыл Б.', 'Гүлназ', 'Мадина', 'Сағындық', 'Нұрхан', 'Нұриман', 'Малика', 'Бекарыс', 'Нұржігіт', 'Құндыз', 'Айзере', 'Кәусар', 'Осман', 'Аягөз', 'Арман', 'Ақнұр', 'Нұрасыл Қ.', 'Батыржан', 'Інжу'];
  var TASKS = [{ n: '1-тапсырма', s: 'Үй жұмысы', max: 1 }, { n: '2-тапсырма', s: 'Топтық', max: 3 }, { n: '3-тапсырма', s: 'Жұптық', max: 2 }, { n: '4-тапсырма', s: 'Жеке', max: 3 }, { n: '5-тапсырма', s: 'Бекіту', max: 1 }];
  var GNAMES = ['Әділет', 'Бірлік', 'Ар-намыс', 'Адалдық', 'Жауапкершілік'];
  var GCOL = ['#b4693f', '#5f9fb8', '#8a4a2a', '#2c5c70', '#9a7b3a'];
  var S = { scores: {}, absent: {}, groups: [], gcount: 4, refl: [0, 0, 0], cluster: [], picked: [] };
  try { var raw = localStorage.getItem(KEY); if (raw) { var d = JSON.parse(raw); for (var k in d) S[k] = d[k]; } } catch (e) {}
  STUDENTS.forEach(function (n) { if (!S.scores[n]) S.scores[n] = [null, null, null, null, null]; });
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function present() { return STUDENTS.filter(function (n) { return !S.absent[n]; }); }

  /* ---------------- Беттер ---------------- */
  var pages = $$('.page'), cur = 0, busy = false;
  var bookEl = $('#book'), cover = $('#cover');

  function buildToc() {
    var html = pages.map(function (p, i) {
      return '<li><button data-go="' + i + '"><b>' + (i + 1) + '</b><span>' + esc(p.dataset.title) + '</span>' + (p.dataset.min ? '<em>' + p.dataset.min + ' мин</em>' : '') + '</button></li>';
    }).join('');
    $('#tocList').innerHTML = html; $('#tocList2').innerHTML = html;
  }
  buildToc();
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]');
    if (g) { closeModals(); go(+g.dataset.go); }
  });

  function showPage(i) {
    pages.forEach(function (p, k) { p.classList.toggle('cur', k === i); });
    cur = i; $('#pno').textContent = (i + 1) + ' / ' + pages.length;
    try { history.replaceState(null, '', '#b' + (i + 1)); } catch (e) { location.hash = 'b' + (i + 1); }
    onEnter(pages[i]);
  }
  function go(i) {
    if (i < 0 || i >= pages.length || i === cur || busy) return;
    var from = pages[cur], to = pages[i], fwd = i > cur;
    onLeave(from);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { showPage(i); to.scrollTop = 0; return; }
    busy = true; to.scrollTop = 0;
    if (fwd) { from.classList.add('anim', 'flip-out'); to.classList.add('cur'); }
    else { to.classList.add('anim', 'flip-in', 'cur'); }
    setTimeout(function () {
      from.classList.remove('anim', 'flip-out', 'flip-in'); to.classList.remove('anim', 'flip-out', 'flip-in');
      busy = false; showPage(i);
    }, 900);
  }
  $('#bPrev').onclick = function () { go(cur - 1); };
  $('#bNext').onclick = function () { go(cur + 1); };
  $('#bToc').onclick = function () { $('#tocModal').hidden = false; };
  $('#bFull').onclick = function () {
    try { if (!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen(); } catch (e) { toast('Толық экран бұл ортада қолжетімсіз'); }
  };
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,select,textarea,[contenteditable=true]')) return;
    if (!cover.hidden && (e.key === 'Enter' || e.key === 'ArrowRight')) { openBook(); return; }
    if (e.key === 'Escape') closeModals();
    if (!$('.modal:not([hidden])') && bookEl.hidden === false) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1);
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1);
    }
  });

  function openBook(target) {
    if (cover.hidden) return;
    $('#book3d').classList.add('open'); cover.classList.add('leaving');
    setTimeout(function () { cover.hidden = true; bookEl.hidden = false; showPage(target || 0); }, 1900);
  }
  $('#openBook').onclick = function () { openBook(); };
  $('#book3d').onclick = function () { openBook(); };
  cover.addEventListener('mousemove', function (e) {
    var b = $('#book3d'); if (b.classList.contains('open')) return;
    var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    b.style.transform = 'rotateX(' + (8 - y * 10) + 'deg) rotateY(' + (-24 + x * 22) + 'deg)';
  });

  /* модальдар */
  function closeModals() { $$('.modal').forEach(function (m) { m.hidden = true; }); }
  $$('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) m.hidden = true; });
  });

  /* ---------------- Мұғалім режимі ---------------- */
  var PIN = '1916';
  function setTeacher(on) {
    document.body.classList.toggle('teacher', on); $('#bKey').setAttribute('aria-pressed', on ? 'true' : 'false');
    try { sessionStorage.setItem('zb-teacher', on ? '1' : ''); } catch (e) {}
  }
  try { if (sessionStorage.getItem('zb-teacher')) setTeacher(true); } catch (e) {}
  $('#bKey').onclick = function () {
    if (document.body.classList.contains('teacher')) { setTeacher(false); toast('Жауап кілттері жасырылды'); return; }
    $('#pinModal').hidden = false; $('#pinIn').value = ''; $('#pinMsg').textContent = ''; setTimeout(function () { $('#pinIn').focus(); }, 50);
  };
  $('#pinForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('#pinIn').value.trim() === PIN) { setTeacher(true); $('#pinModal').hidden = true; toast('Мұғалім режимі қосылды'); }
    else $('#pinMsg').textContent = 'Код қате.';
  });

  /* ---------------- Бетке кіру/шығу ---------------- */
  function onEnter(p) {
    if (p.id === 'p-qor') renderSummary();
    if (p.id === 'p-t2') labelGroups();
    if (p.id === 'p-t5') layoutGame();
    if (p.id === 'p-refl') setTimeout(drawFlags, 50);
  }
  function onLeave(p) { if (p.id === 'p-video') player.pause(); }

  /* ---------------- «Иә» ойыны ---------------- */
  var iaI = -1;
  $('#iaNext').onclick = function () {
    var li = $$('#iaList li'); if (iaI >= li.length - 1) return;
    iaI++; li.forEach(function (x, k) { x.classList.toggle('on', k <= iaI); x.classList.toggle('cur', k === iaI); });
    var s = $('#iaSeal'); s.classList.remove('stamp'); void s.offsetWidth; s.classList.add('stamp');
    if (iaI === li.length - 1) $('#iaNext').textContent = 'Дайынбыз!';
  };
  $('#iaReset').onclick = function () { iaI = -1; $$('#iaList li').forEach(function (x) { x.className = ''; }); $('#iaSeal').classList.remove('stamp'); $('#iaNext').textContent = 'Келесі сұрақ'; };

  /* ---------------- Топқа бөлу ---------------- */
  function renderRoster() {
    $('#roster').innerHTML = STUDENTS.map(function (n, i) { return '<label><input type="checkbox" data-st="' + i + '"' + (S.absent[n] ? '' : ' checked') + '>' + esc(n) + '</label>'; }).join('');
    $('#presentInfo').textContent = 'Сабақта: ' + present().length + ' оқушы';
  }
  $('#roster').addEventListener('change', function (e) {
    var i = e.target.dataset.st; if (i == null) return;
    S.absent[STUDENTS[i]] = !e.target.checked; save(); renderRoster(); renderJournal();
  });
  function renderGroups() {
    if (!S.groups.length) { $('#groups').innerHTML = '<p class="muted">«Топқа бөлу» батырмасын басыңыз.</p>'; return; }
    $('#groups').innerHTML = S.groups.map(function (g, i) {
      return '<div class="grp" style="--gc:' + GCOL[i] + '"><h3>«' + GNAMES[i] + '» тобы</h3><ul>' + g.map(function (n, k) { return '<li style="animation-delay:' + (k * 60) + 'ms">' + esc(n) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  }
  function makeGroups() {
    var n = +$('#grpCount').value, list = present().slice();
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
    var gs = []; for (var g = 0; g < n; g++) gs.push([]);
    list.forEach(function (nm, k) { gs[k % n].push(nm); });
    return gs;
  }
  $('#grpCount').value = S.gcount;
  $('#grpGo').onclick = function () {
    S.gcount = +$('#grpCount').value; var box = $('#groups'), c = 0;
    box.classList.add('shuffling');
    var iv = setInterval(function () { S.groups = makeGroups(); renderGroups(); if (++c > 9) { clearInterval(iv); box.classList.remove('shuffling'); save(); renderJournal(); } }, 110);
  };
  function groupOf(n) { for (var i = 0; i < S.groups.length; i++) if (S.groups[i].indexOf(n) >= 0) return i; return -1; }
  function labelGroups() {
    $$('.gname').forEach(function (el) {
      var g = +el.dataset.g;
      el.textContent = S.groups[g] ? '«' + GNAMES[g] + '»' : (g + 1) + '-топ';
      el.title = S.groups[g] ? S.groups[g].join(', ') : '';
    });
  }
  renderRoster(); renderGroups();

  /* ---------------- Ыстық орындық ---------------- */
  $('#pickBtn').onclick = function () {
    var pool = present().filter(function (n) { return S.picked.indexOf(n) < 0; });
    if (!pool.length) { S.picked = []; pool = present(); }
    if (!pool.length) return;
    var drum = $('#drum'), span = drum.querySelector('span'), c = 0;
    drum.classList.remove('done'); drum.classList.add('spin');
    var iv = setInterval(function () {
      span.textContent = pool[Math.floor(Math.random() * pool.length)];
      if (++c > 18) {
        clearInterval(iv); var w = pool[Math.floor(Math.random() * pool.length)];
        span.textContent = w; drum.classList.remove('spin'); drum.classList.add('done'); S.picked.push(w); save();
      }
    }, 80);
  };
  $$('.qcard').forEach(function (q) { q.onclick = function () { q.classList.toggle('used'); }; });

  /* ---------------- Мәтін ---------------- */
  $$('.tab').forEach(function (t) {
    t.onclick = function () {
      $$('.tab').forEach(function (x) { x.classList.toggle('on', x === t); });
      $$('.tabpane').forEach(function (x) { x.classList.toggle('on', x.dataset.pane === t.dataset.tab); });
    };
  });
  var stI = -1;
  $('#readStep').onclick = function () {
    var st = $$('#poem .st'); stI = (stI + 1) % (st.length + 1);
    st.forEach(function (x, k) { x.classList.toggle('hl', k === stI); });
    if (st[stI]) st[stI].scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  $('#goalBtn').onclick = function () { $('#goalCard').classList.add('open'); };
  $$('.flip').forEach(function (f) { f.onclick = function () { f.classList.toggle('on'); }; });

  /* ---------------- Таймер ---------------- */
  $$('[data-timer]').forEach(function (el) {
    var total = +el.dataset.timer, left = total, iv = null, C = 2 * Math.PI * 20;
    el.innerHTML = '<svg viewBox="0 0 48 48"><circle class="tr-bg" cx="24" cy="24" r="20"/><circle class="tr-fg" cx="24" cy="24" r="20" stroke-dasharray="' + C + '" stroke-dashoffset="0"/></svg><span class="tt"></span><button type="button" data-a="go">Бастау</button><button type="button" data-a="re">Қайта</button>';
    var fg = el.querySelector('.tr-fg'), tt = el.querySelector('.tt'), bgo = el.querySelector('[data-a=go]');
    function draw() { tt.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); fg.style.strokeDashoffset = C * (1 - left / total); el.classList.toggle('end', left === 0); }
    function stop() { clearInterval(iv); iv = null; bgo.textContent = left ? 'Бастау' : 'Бастау'; }
    bgo.onclick = function () {
      if (iv) { stop(); bgo.textContent = 'Жалғастыру'; return; }
      if (!left) left = total;
      bgo.textContent = 'Кідірту';
      iv = setInterval(function () { left = Math.max(0, left - 1); draw(); if (!left) stop(); }, 1000);
    };
    el.querySelector('[data-a=re]').onclick = function () { stop(); left = total; draw(); };
    draw();
  });

  /* ---------------- Кластер ---------------- */
  var brs = $$('#cluster .c-br');
  brs.forEach(function (b, i) {
    var a = (i * 60 - 90) * Math.PI / 180;
    b.style.left = (50 + Math.cos(a) * 34) + '%'; b.style.top = (50 + Math.sin(a) * 38) + '%';
    var sp = b.querySelector('span'); sp.textContent = S.cluster[i] || '';
    sp.addEventListener('input', function () { S.cluster[i] = sp.textContent; save(); });
  });
  $('#clusterClear').onclick = function () { S.cluster = []; brs.forEach(function (b) { b.querySelector('span').textContent = ''; }); save(); };
  $('#pairsBtn').onclick = function () {
    var src = S.groups.length ? S.groups : [present()], out = [];
    src.forEach(function (g) {
      for (var i = 0; i < g.length; i += 2) {
        if (i + 2 === g.length - 1) { out.push(g.slice(i, i + 3)); break; }
        out.push(g.slice(i, i + 2));
      }
    });
    $('#pairs').innerHTML = out.map(function (p) { return '<span>' + p.map(esc).join(' – ') + '</span>'; }).join('');
  };

  /* ---------------- Бекіту ойыны ---------------- */
  var PARTS = ['Экспозиция', 'Байланыс', 'Оқиғаның дамуы', 'Шарықтау шегі', 'Шешім'];
  var EVENTS = [
    'Верныйда патша жандаралдары билік құрады; Жетісу ауылдары, 1916 жыл',
    '«Отыз бір – он тоғызды алады» деген суық хабар жетеді',
    'Пристав бала сұрайды, ел: «Қырсаң да, баламызды бермейміз» дейді',
    '«Шапқан кім?» – Бекболат өз атын айтады, оны дарға асады',
    'Тұтқындар босатылмайды, пристав Ұзынағашқа құтылып кетеді'
  ];
  var POS = [[10, 78], [29, 64], [49, 39], [69, 19], [89, 76]];
  var map = $('#map'), deck = $('#deck'), sel = null, placed = {};
  POS.forEach(function (p, i) {
    var st = document.createElement('div'); st.className = 'station'; st.dataset.part = i;
    st.style.left = p[0] + '%'; st.style.top = p[1] + '%'; st.innerHTML = '<b>' + PARTS[i] + '</b>';
    map.appendChild(st);
  });
  function dealCards() {
    placed = {}; deck.innerHTML = ''; $$('.station').forEach(function (s) { s.classList.remove('ok', 'bad'); var c = s.querySelector('.ecard'); if (c) c.remove(); });
    var order = EVENTS.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    order.forEach(function (i) { var c = document.createElement('button'); c.type = 'button'; c.className = 'ecard'; c.dataset.ev = i; c.textContent = EVENTS[i]; deck.appendChild(c); });
    $('#gScore').textContent = '';
  }
  function placeCard(card, st) {
    var prev = st.querySelector('.ecard'); if (prev && prev !== card) deck.appendChild(prev);
    st.appendChild(card); st.classList.remove('ok', 'bad'); card.classList.remove('sel'); sel = null;
    $$('.station').forEach(function (s) { s.classList.remove('target'); });
  }
  function layoutGame() { if (!deck.children.length && !$('.station .ecard')) dealCards(); }
  deck.addEventListener('click', function (e) { var c = e.target.closest('.ecard'); if (c && !c._dragged) selectCard(c); });
  map.addEventListener('click', function (e) {
    var c = e.target.closest('.ecard'); if (c && !c._dragged) { selectCard(c); return; }
    var st = e.target.closest('.station'); if (st && sel) placeCard(sel, st);
  });
  function selectCard(c) {
    if (sel === c) { c.classList.remove('sel'); sel = null; $$('.station').forEach(function (s) { s.classList.remove('target'); }); return; }
    if (sel) sel.classList.remove('sel'); sel = c; c.classList.add('sel'); $$('.station').forEach(function (s) { s.classList.add('target'); });
  }
  // сүйреу
  var drag = null;
  document.addEventListener('pointerdown', function (e) {
    var c = e.target.closest('.ecard'); if (!c || !$('#game').contains(c)) return;
    drag = { c: c, x: e.clientX, y: e.clientY, moved: false, ghost: null }; c._dragged = false;
  });
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.moved) { drag.moved = true; drag.c._dragged = true; var r = drag.c.getBoundingClientRect(); drag.ghost = drag.c.cloneNode(true); drag.ghost.classList.add('drag'); drag.ghost.style.width = r.width + 'px'; document.body.appendChild(drag.ghost); drag.c.style.opacity = '.3'; drag.dx = e.clientX - r.left; drag.dy = e.clientY - r.top; }
    drag.ghost.style.left = (e.clientX - drag.dx) + 'px'; drag.ghost.style.top = (e.clientY - drag.dy) + 'px';
    $$('.station').forEach(function (s) { var r = s.getBoundingClientRect(); s.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); });
  });
  document.addEventListener('pointerup', function (e) {
    if (!drag) return; var d = drag; drag = null;
    if (!d.moved) return;
    d.ghost.remove(); d.c.style.opacity = '';
    var st = $('.station.over'); $$('.station').forEach(function (s) { s.classList.remove('over'); });
    if (st) placeCard(d.c, st); else if (!d.c.closest('.deck')) deck.appendChild(d.c);
    setTimeout(function () { d.c._dragged = false; }, 0);
  });
  $('#gShuffle').onclick = dealCards;
  $('#gCheck').onclick = function () {
    var ok = 0;
    $$('.station').forEach(function (s) {
      var c = s.querySelector('.ecard'); s.classList.remove('ok', 'bad');
      if (!c) return; if (+c.dataset.ev === +s.dataset.part) { s.classList.add('ok'); ok++; } else s.classList.add('bad');
    });
    $('#gScore').textContent = ok + ' / 5 дұрыс' + (ok === 5 ? ' — сюжет картасы толық!' : '');
  };

  /* ---------------- Рефлексия ---------------- */
  function drawFlags() {
    $$('.flag').forEach(function (f) { f.remove(); });
    var peak = $('.peak');
    $$('.tier').forEach(function (t, i) {
      t.querySelector('.cnt').textContent = S.refl[i] || 0;
      for (var k = 0; k < Math.min(S.refl[i] || 0, 30); k++) {
        var f = document.createElement('span'); f.className = 'flag';
        f.style.left = (t.offsetLeft + t.offsetWidth * (0.1 + ((k * 37) % 80) / 100)) + 'px';
        f.style.top = 'calc(' + t.offsetTop + 'px - 1.9rem)'; f.style.animationDelay = (k * 30) + 'ms';
        peak.appendChild(f);
      }
    });
  }
  $$('.tier').forEach(function (t, i) { t.onclick = function () { S.refl[i] = (S.refl[i] || 0) + 1; save(); drawFlags(); }; });
  $('#reflReset').onclick = function () { S.refl = [0, 0, 0]; save(); drawFlags(); };
  drawFlags();

  /* ---------------- Электронды журнал ---------------- */
  var hlCol = -1;
  function total(n) { var a = S.scores[n], s = 0, any = false; a.forEach(function (v) { if (v != null) { s += v; any = true; } }); return any ? s : null; }
  function done(n) { return S.scores[n].every(function (v) { return v != null; }); }
  function level(t) { return t == null ? '' : t >= 9 ? 'Жоғары' : t >= 6 ? 'Орта' : 'Төмен'; }
  function mark(t) { return t == null ? '' : t >= 9 ? 5 : t >= 7 ? 4 : t >= 5 ? 3 : 2; }
  function renderJournal() {
    var h = '<thead><tr><th>№</th><th>Аты-жөні</th><th>Топ</th>' + TASKS.map(function (t, i) { return '<th class="' + (i === hlCol ? 'hl' : '') + '">' + t.n + '<br>' + t.s + ' (' + t.max + ' балл)</th>'; }).join('') + '<th>Барлығы<br>(10 балл)</th><th>Деңгей</th><th>Баға</th></tr></thead><tbody>';
    STUDENTS.forEach(function (n, r) {
      var g = groupOf(n), t = total(n), lv = done(n) ? level(t) : '';
      h += '<tr class="' + (S.absent[n] ? 'absent' : '') + '"><td>' + (r + 1) + '</td><td class="nm">' + esc(n) + (S.absent[n] ? ' <span class="muted small">(жоқ)</span>' : '') + '</td><td>' + (g >= 0 ? GNAMES[g] : '–') + '</td>';
      TASKS.forEach(function (tk, c) {
        h += '<td class="' + (c === hlCol ? 'hl' : '') + '"><span class="sc">';
        for (var v = 0; v <= tk.max; v++) h += '<button data-r="' + r + '" data-c="' + c + '" data-v="' + v + '" class="' + (S.scores[n][c] === v ? 'on' : '') + '" aria-label="' + esc(n) + ', ' + tk.n + ': ' + v + ' балл">' + v + '</button>';
        h += '</span></td>';
      });
      h += '<td class="tot">' + (t == null ? '–' : t) + '</td><td>' + (lv ? '<span class="lvl ' + (lv === 'Жоғары' ? 'h' : lv === 'Орта' ? 'm' : 'l') + '">' + lv + '</span>' : '') + '</td><td class="tot">' + (done(n) ? mark(t) : '') + '</td></tr>';
    });
    $('#jt').innerHTML = h + '</tbody>';
  }
  $('#jt').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-r]'); if (!b) return;
    var n = STUDENTS[+b.dataset.r], c = +b.dataset.c, v = +b.dataset.v;
    S.scores[n][c] = S.scores[n][c] === v ? null : v; save();
    var wrap = $('.j-wrap'), st = wrap.scrollTop, sl = wrap.scrollLeft; renderJournal(); wrap.scrollTop = st; wrap.scrollLeft = sl;
  });
  function openJournal(col) {
    hlCol = col; renderJournal(); $('#jMsg').textContent = ''; $('#jModal').hidden = false;
    if (col >= 0) setTimeout(function () { var th = $$('#jt th')[3 + col]; if (th) th.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30);
  }
  $('#bJournal').onclick = function () { openJournal(-1); };
  document.addEventListener('click', function (e) { var g = e.target.closest('[data-grade]'); if (g) openJournal(+g.dataset.grade); });
  function tableRows() {
    var rows = [['№', 'Аты-жөні', 'Топ'].concat(TASKS.map(function (t) { return t.n + ' (' + t.max + ' балл)'; }), ['Барлығы (10 балл)', 'Деңгей', 'Баға'])];
    STUDENTS.forEach(function (n, r) {
      var g = groupOf(n), t = total(n);
      rows.push([r + 1, n + (S.absent[n] ? ' (жоқ)' : ''), g >= 0 ? GNAMES[g] : ''].concat(S.scores[n].map(function (v) { return v == null ? '' : v; }), [t == null ? '' : t, done(n) ? level(t) : '', done(n) ? mark(t) : '']));
    });
    return rows;
  }
  function copyText(txt) {
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return fallback(); });
    return Promise.resolve(fallback());
  }
  $('#jCopy').onclick = function () {
    var head = 'Қазақ әдебиеті · 7 «Б» · Ж. Жабаев «Зілді бұйрық» · ' + new Date().toLocaleDateString('kk-KZ') + '\n';
    copyText(head + tableRows().map(function (r) { return r.join('\t'); }).join('\n')).then(function (ok) {
      $('#jMsg').textContent = ok ? 'Көшірілді: Excel не БілімClass кестесіне қойыңыз (Ctrl+V).' : 'Көшіру мүмкін болмады.';
    });
  };
  $('#jCsv').onclick = function () {
    var csv = '﻿' + tableRows().map(function (r) { return r.map(function (v) { v = String(v); return /[";,\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';'); }).join('\r\n');
    try {
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = '7B_Zildi_buiryq_bagalau.csv'; document.body.appendChild(a); a.click(); a.remove();
      $('#jMsg').textContent = 'CSV файлы жүктелді.';
    } catch (e) { $('#jMsg').textContent = 'Жүктеу мүмкін емес — «Нәтижелерді көшіру» батырмасын қолданыңыз.'; }
  };
  var clearArm = 0;
  $('#jClear').onclick = function () {
    if (Date.now() - clearArm > 3000) { clearArm = Date.now(); $('#jMsg').textContent = 'Барлық баллды өшіру үшін «Тазалау»-ды тағы бір рет басыңыз.'; return; }
    STUDENTS.forEach(function (n) { S.scores[n] = [null, null, null, null, null]; }); save(); renderJournal(); $('#jMsg').textContent = 'Журнал тазартылды.';
  };
  function renderSummary() {
    var graded = STUDENTS.filter(function (n) { return total(n) != null; }), sum = 0, lv = { 'Жоғары': 0, 'Орта': 0, 'Төмен': 0 };
    graded.forEach(function (n) { var t = total(n); sum += t; if (done(n)) lv[level(t)]++; });
    $('#sumBox').innerHTML = '<div><b>' + present().length + '</b>сабақта</div><div><b>' + graded.length + '</b>бағаланды</div><div><b>' + (graded.length ? (sum / graded.length).toFixed(1) : '–') + '</b>орташа балл</div><div><b>' + lv['Жоғары'] + ' / ' + lv['Орта'] + ' / ' + lv['Төмен'] + '</b>жоғары / орта / төмен</div>';
  }
  renderJournal();

  /* ---------------- Бейне ойнатқыш ---------------- */
  var player = (function () {
    var F = window.BuiryqFilm, film = null, playing = false, t = 0, t0 = 0, p0 = 0, raf = 0, actx = null, stopA = null;
    var pv = $('#pv'), D = F ? F.DURATION : 58;
    $('#narr').innerHTML = (F ? F.SUBS : []).map(function (s) { return '<li><span>' + fmt(s[0]) + '</span>' + esc(s[2]) + '</li>'; }).join('');
    function fmt(x) { x = Math.max(0, Math.floor(x)); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
    function ensure() {
      if (film || !F || !window.THREE) return !!film;
      try { film = F.create(pv, { pixelRatio: 1.5 }); film.canvas.style.zIndex = 1; pv.querySelector('.poster').style.display = 'none'; new ResizeObserver(function () { film.resize(); }).observe(pv); }
      catch (e) { toast('3D бейнені бұл компьютер көрсете алмады — MP4 нұсқасын ашыңыз'); return false; }
      return true;
    }
    function overlay() {
      var o = F.overlayAt(t);
      $('#ovTitle').style.opacity = o.title; $('#ovQ').style.opacity = o.question; $('#ovQ i').style.opacity = o.question2;
      $('#ovSub').textContent = o.sub; $('#ovFade').style.opacity = o.fade;
      $('#pSeek').value = t; $('#pTime').textContent = fmt(t) + ' / ' + fmt(D);
    }
    function frame() {
      if (!playing) return;
      t = Math.min(D, t0 + (performance.now() - p0) / 1000);
      film.renderAt(t); overlay();
      if (t >= D) { pause(); $('#pPlay').textContent = 'Ойнату'; return; }
      raf = requestAnimationFrame(frame);
    }
    function startAudio() {
      if (stopA) { stopA(); stopA = null; }
      if (!$('#pSound').checked) return;
      try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); stopA = F.scheduleAudio(actx, actx.destination, t); } catch (e) {}
    }
    function play() {
      if (!ensure()) return;
      if (t >= D - 0.05) t = 0;
      playing = true; t0 = t; p0 = performance.now(); $('#bigPlay').hidden = true; $('#pPlay').textContent = 'Кідірту';
      startAudio(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
    }
    function pause() {
      playing = false; cancelAnimationFrame(raf); if (stopA) { stopA(); stopA = null; }
      $('#pPlay').textContent = 'Ойнату'; if (t < D) $('#bigPlay').hidden = false;
    }
    function seek(x) { t = Math.max(0, Math.min(D, x)); if (film) { film.renderAt(t); overlay(); } if (playing) { t0 = t; p0 = performance.now(); startAudio(); } }
    $('#bigPlay').onclick = play;
    $('#pPlay').onclick = function () { playing ? pause() : play(); };
    $('#pReplay').onclick = function () { t = 0; if (!playing) play(); else seek(0); };
    $('#pSeek').addEventListener('input', function () { if (!ensure()) return; seek(+this.value); });
    $('#pSubs').onchange = function () { pv.classList.toggle('nosubs', !this.checked); };
    $('#pSound').onchange = function () { if (playing) startAudio(); };
    $('#pFull').onclick = function () { try { if (document.fullscreenElement) document.exitFullscreen(); else pv.requestFullscreen(); } catch (e) {} };
    overlay(); $('#ovTitle').style.opacity = 1; $('#ovFade').style.opacity = 0;
    return { pause: pause };
  })();

  var hm = /^#b(\d+)$/.exec(location.hash);
  if (hm) { var hi = Math.min(pages.length, Math.max(1, +hm[1])) - 1; cover.hidden = true; bookEl.hidden = false; showPage(hi); }
})();
