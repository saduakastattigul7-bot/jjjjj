/* «Еңлік-Кебек» дастанының жаңашылдығы — электронды оқулық логикасы */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const A = window.ART;

/* ---------------- Сақтау (браузер жады) ---------------- */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem("ek." + k); return v === null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem("ek." + k, JSON.stringify(v)); } catch (e) {} }
};
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200); }
function ask(msg) {
  return new Promise((res) => {
    const box = $("#askBox"); $("#askMsg").textContent = msg; box.classList.add("show");
    const done = (v) => { box.classList.remove("show"); $("#askYes").onclick = $("#askNo").onclick = null; res(v); };
    $("#askYes").onclick = () => done(true); $("#askNo").onclick = () => done(false); $("#askYes").focus();
  });
}
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------------- SVG градиенттері ---------------- */
$("#svgdefs").innerHTML = `<svg width="0" height="0">${A.DEFS}
  <defs><radialGradient id="rayLit" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#f2b632"/></radialGradient>
  <linearGradient id="sandG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#e0a93a"/></linearGradient></defs></svg>`;

/* ---------------- Электронды журнал: деректер ---------------- */
const TASKS = [
  { id: "t1", name: "1-тапсырма", sub: "Үй жұмысы", max: 1 },
  { id: "t2", name: "2-тапсырма", sub: "Топтық (кітап)", max: 3 },
  { id: "t3", name: "3-тапсырма", sub: "Жұптық", max: 2 },
  { id: "t4", name: "4-тапсырма", sub: "Жеке", max: 3 },
  { id: "t5", name: "5-тапсырма", sub: "Бекіту", max: 1 }
];
const MAXT = TASKS.reduce((a, t) => a + t.max, 0);
let J = store.get("journal", null);
if (!J || !Array.isArray(J.students)) {
  J = { students: ["Ислам", "Мұқағали", "Мейрамбек"].map((n, i) => ({ id: "s" + i + Date.now(), name: n, s: {}, fb: "" })) };
}
const saveJ = () => { store.set("journal", J); const s = $("#jSaved"); s.classList.add("show"); clearTimeout(saveJ._t); saveJ._t = setTimeout(() => s.classList.remove("show"), 1200); };
const total = (st) => TASKS.reduce((a, t) => a + (Number(st.s[t.id]) || 0), 0);
const mark = (sum) => (sum >= 9 ? 5 : sum >= 7 ? 4 : sum >= 5 ? 3 : 2);
const anyScore = (st) => TASKS.some((t) => st.s[t.id] !== undefined && st.s[t.id] !== null);
function setScore(sid, tid, v) {
  const st = J.students.find((x) => x.id === sid); if (!st) return;
  st.s[tid] = st.s[tid] === v ? null : v;
  saveJ(); renderAll();
}
function chipsHTML(st, t) {
  let h = '<span class="chips">';
  for (let v = 0; v <= t.max; v++) h += `<button class="chip ${st.s[t.id] === v ? "on" : ""}" data-sid="${st.id}" data-tid="${t.id}" data-v="${v}">${v}</button>`;
  return h + "</span>";
}
function lampOf(name) {
  const r = store.get("refl", []).filter((e) => e.name === name);
  return r.length ? r[r.length - 1].lamp : null;
}
const LAMP = { g: ["#5aa469", "жасыл"], y: ["#e2b34a", "сары"], b: ["#4d9fd6", "көк"] };
let hlTask = null;
function renderJournal() {
  const tb = $("#jTable");
  let h = `<tr><th>№</th><th>Оқушы</th>${TASKS.map((t) => `<th class="${hlTask === t.id ? "hl" : ""}">${t.name}<br>${t.sub}<small>${t.max} балл</small></th>`).join("")}<th>Барлығы<small>${MAXT} балл</small></th><th>Баға</th><th>Рефлексия</th><th>Кері байланыс</th><th></th></tr>`;
  J.students.forEach((st, i) => {
    const sum = total(st), lp = lampOf(st.name);
    h += `<tr><td>${i + 1}</td><td class="name"><input value="${esc(st.name)}" data-name="${st.id}" aria-label="Оқушының аты"></td>
      ${TASKS.map((t) => `<td class="${hlTask === t.id ? "hl" : ""}">${chipsHTML(st, t)}</td>`).join("")}
      <td class="tot">${sum}</td><td class="mark">${anyScore(st) ? mark(sum) : "—"}</td>
      <td>${lp ? `<span class="lamp" style="background:${LAMP[lp][0]};color:${LAMP[lp][0]}"></span>${LAMP[lp][1]}` : "—"}</td>
      <td><input class="fb" value="${esc(st.fb)}" data-fb="${st.id}" placeholder="Жарайсың! / Назар аудар..."></td>
      <td><button class="del" data-del="${st.id}" title="Өшіру">✕</button></td></tr>`;
  });
  tb.innerHTML = h;
  $("#jDate").textContent = lessonDate();
}
function renderGraders() {
  $$(".grader").forEach((g) => {
    const t = TASKS.find((x) => x.id === g.dataset.task);
    g.innerHTML = `<div class="gh">✎ Бағалау (${t.name}, ${t.max} балл) <span class="spacer"></span><button class="tb" data-openj="${t.id}">📒 Журналда ашу</button></div>` +
      J.students.map((st) => `<div class="gr"><span class="nm">${esc(st.name)}</span>${chipsHTML(st, t)}<span class="muted">барлығы: <b>${total(st)}</b> / ${MAXT}</span></div>`).join("");
  });
}
function renderSelects() {
  ["#gPlayer", "#rPlayer"].forEach((s) => {
    const el = $(s), cur = el.value;
    el.innerHTML = J.students.map((st) => `<option>${esc(st.name)}</option>`).join("");
    if (J.students.some((x) => x.name === cur)) el.value = cur;
  });
  $("#coverStudents").textContent = J.students.map((s) => s.name).join(", ");
}
function renderAll() { renderJournal(); renderGraders(); renderSelects(); }

document.addEventListener("click", (e) => {
  const c = e.target.closest(".chip[data-sid]");
  if (c) setScore(c.dataset.sid, c.dataset.tid, Number(c.dataset.v));
  const d = e.target.closest("[data-del]");
  if (d) {
    const st = J.students.find((x) => x.id === d.dataset.del);
    if (st) ask(`«${st.name}» журналдан өшірілсін бе?`).then((ok) => { if (ok) { J.students = J.students.filter((x) => x !== st); saveJ(); renderAll(); } });
  }
  const o = e.target.closest("[data-openj]");
  if (o) openJournal(o.dataset.openj);
  const ja = e.target.closest("[data-jaction]");
  if (ja) journalAction(ja.dataset.jaction);
});
$("#jTable").addEventListener("input", (e) => {
  const n = e.target.dataset.name, f = e.target.dataset.fb;
  if (n) { const st = J.students.find((x) => x.id === n); st.name = e.target.value; saveJ(); renderGraders(); renderSelects(); }
  if (f) { const st = J.students.find((x) => x.id === f); st.fb = e.target.value; saveJ(); }
});
$("#jAdd").onclick = () => { J.students.push({ id: "s" + Date.now(), name: "Жаңа оқушы", s: {}, fb: "" }); saveJ(); renderAll(); const ins = $$("#jTable input[data-name]"); ins[ins.length - 1].select(); };
$("#jClear").onclick = async () => { if (await ask("Барлық балл мен кері байланыс өшірілсін бе? (Оқушылар тізімі қалады)")) { J.students.forEach((s) => { s.s = {}; s.fb = ""; }); saveJ(); renderAll(); } };
function openJournal(task) { hlTask = task || null; renderJournal(); $("#journal").classList.add("show"); }
function closeJournal() { $("#journal").classList.remove("show"); }
$("#btnJournal").onclick = () => openJournal();
$("#jClose").onclick = closeJournal;
$("#journal").addEventListener("click", (e) => { if (e.target.id === "journal") closeJournal(); });

function lessonDate() { return store.get("ed.date", null) || new Date().toLocaleDateString("ru-RU"); }
function journalRows() {
  const head = ["№", "Оқушы", ...TASKS.map((t) => `${t.name} (${t.max})`), `Барлығы (${MAXT})`, "Баға", "Рефлексия", "Кері байланыс"];
  const rows = J.students.map((st, i) => {
    const lp = lampOf(st.name);
    return [i + 1, st.name, ...TASKS.map((t) => (st.s[t.id] ?? "")), total(st), anyScore(st) ? mark(total(st)) : "", lp ? LAMP[lp][1] : "", st.fb];
  });
  const meta = [["Пән", "Қазақ әдебиеті"], ["Сынып", "8"], ["Тақырып", "«Еңлік-Кебек» дастанының жаңашылдығы"], ["Күні", lessonDate()]];
  return { head, rows, meta };
}
async function journalAction(a) {
  const { head, rows, meta } = journalRows();
  if (a === "open") return openJournal();
  if (a === "print") { openJournal(); setTimeout(() => window.print(), 300); return; }
  if (a === "csv") {
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [...meta.map((m) => m.map(q).join(";")), "", head.map(q).join(";"), ...rows.map((r) => r.map(q).join(";"))];
    const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a2 = document.createElement("a"); a2.href = URL.createObjectURL(blob); a2.download = `Enlik-Kebek_jurnal_${lessonDate().replace(/\W+/g, "-")}.csv`; a2.click();
    setTimeout(() => URL.revokeObjectURL(a2.href), 2000); toast("CSV файлы жүктелді"); return;
  }
  if (a === "copy") {
    const tsv = [...meta.map((m) => m.join("\t")), "", head.join("\t"), ...rows.map((r) => r.join("\t"))].join("\n");
    const html = `<table border="1" style="border-collapse:collapse">${meta.map((m) => `<tr><td><b>${esc(m[0])}</b></td><td colspan="${head.length - 1}">${esc(m[1])}</td></tr>`).join("")}<tr>${head.map((x) => `<th>${esc(x)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table>`;
    try {
      if (window.ClipboardItem && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([tsv], { type: "text/plain" }), "text/html": new Blob([html], { type: "text/html" }) })]);
      } else await navigator.clipboard.writeText(tsv);
      toast("Көшірілді! Excel немесе Word-қа қойыңыз (Ctrl+V)");
    } catch (e) {
      const ta = document.createElement("textarea"); ta.value = tsv; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy"); ta.remove();
      toast(ok ? "Көшірілді! Excel немесе Word-қа қойыңыз (Ctrl+V)" : "Көшіру мүмкін болмады — CSV жүктеп алыңыз");
    }
  }
}

/* ---------------- Өңделетін өрістер ---------------- */
$$("[data-store]").forEach((el) => {
  const k = "ed." + el.dataset.store, v = store.get(k, null);
  if (v !== null) el.textContent = v;
  el.addEventListener("input", () => { store.set(k, el.textContent.trim()); if (el.dataset.store === "date") renderJournal(); });
});
if (!store.get("ed.date", null)) $("#lessonDate").textContent = new Date().toLocaleDateString("ru-RU");
$("#yearNow").textContent = new Date().getFullYear();

/* ---------------- Беттер мен навигация ---------------- */
const pages = $$(".page");
pages.forEach((p, i) => {
  if (!p.dataset.id) p.dataset.id = i === 0 ? "cover" : "p" + i;
  if (i > 0) { const n = document.createElement("div"); n.className = "pnum"; n.textContent = i; p.appendChild(n); }
});
let cur = 0, busy = false;
function tocHTML() {
  return pages.map((p, i) => `<a href="#${p.dataset.id}" data-goi="${i}"><span class="n">${i || "★"}</span><span>${esc(p.dataset.toc || p.dataset.title)}</span>${p.dataset.time ? `<span class="ttag">${p.dataset.time}</span>` : ""}<span class="dots"></span><span class="pg">${i || ""}</span></a>`).join("");
}
$("#tocPage").innerHTML = tocHTML();
$("#tocDrawer").innerHTML = tocHTML();
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-goi]");
  if (a) { e.preventDefault(); closeDrawer(); go(Number(a.dataset.goi)); }
  const g = e.target.closest("[data-go]");
  if (g) { const i = pages.findIndex((p) => p.dataset.id === g.dataset.go); if (i >= 0) go(i); }
});
function show(i) {
  pages.forEach((p, k) => { p.className = p.className.replace(/\b(active|under|turn-out|turn-in)\b/g, "").trim(); if (k === i) p.classList.add("active"); });
  cur = i; onEnter(i);
}
function go(i) {
  if (i < 0 || i >= pages.length || i === cur || busy) return;
  const old = pages[cur], nw = pages[i], fwd = i > cur;
  busy = true; onLeave(cur);
  if (fwd) { old.classList.add("turn-out"); nw.classList.add("under"); }
  else { nw.classList.add("turn-in"); }
  const dur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--turn")) * 1000 || 550;
  setTimeout(() => { busy = false; show(i); }, dur + 20);
}
function onLeave(i) { const v = pages[i].querySelector("video"); if (v) v.pause(); }
function onEnter(i) {
  const p = pages[i];
  $("#pageTitle").innerHTML = i === 0 ? "<b>«Еңлік-Кебек»</b> дастанының жаңашылдығы" : `<b>${i}/${pages.length - 1}</b> · ${esc(p.dataset.title)}`;
  history.replaceState(null, "", "#" + p.dataset.id);
  $("#btnPrev").disabled = i === 0; $("#btnNext").disabled = i === pages.length - 1;
  const inner = p.querySelector(".inner"); if (inner) inner.scrollTop = 0;
  if (i === 0) $("#book3d").classList.remove("open");
}
$("#btnNext").onclick = () => go(cur + 1);
$("#btnPrev").onclick = () => go(cur - 1);
$("#btnHome").onclick = () => go(0);
function openDrawer() { $("#drawer").classList.add("show"); $("#scrim").classList.add("show"); }
function closeDrawer() { $("#drawer").classList.remove("show"); $("#scrim").classList.remove("show"); }
$("#btnToc").onclick = () => ($("#drawer").classList.contains("show") ? closeDrawer() : openDrawer());
$("#scrim").onclick = closeDrawer;
function toggleFull() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => toast("Толық экран бұл терезеде қолжетімсіз (F11 басыңыз)"));
  else document.exitFullscreen?.();
}
$("#btnFull").onclick = toggleFull;
document.addEventListener("keydown", (e) => {
  const t = e.target;
  if (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName)) { if (e.key === "Escape") t.blur(); return; }
  if (e.key === "Escape") { closeJournal(); closeDrawer(); return; }
  if ($("#journal").classList.contains("show") || $("#askBox").classList.contains("show")) return;
  if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); }
  else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); }
  else if (e.key === "Home") go(0);
  else if (e.key.toLowerCase() === "f" || e.key.toLowerCase() === "а") toggleFull();
  else if (e.key.toLowerCase() === "j" || e.key.toLowerCase() === "о") openJournal();
  else if (e.key.toLowerCase() === "m" || e.key.toLowerCase() === "ь") openDrawer();
});

/* ---------------- Мұқаба: 3D кітап ---------------- */
$("#coverArt").innerHTML = `
  <defs><linearGradient id="cvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9f8"/><stop offset="1" stop-color="#fff6dc"/></linearGradient></defs>
  <rect width="300" height="400" fill="url(#cvSky)"/>
  <g transform="translate(150,250)"><circle r="70" fill="url(#gSunGlow)"/><circle r="38" fill="url(#gSun)"/></g>
  <path d="M0,290 Q80,260 150,285 T300,280 L300,400 L0,400 Z" fill="#a8d08d"/><path d="M0,330 Q90,305 170,330 T300,320 L300,400 L0,400 Z" fill="#7fb771"/>
  ${A.yurt(40, 330, .38)}${A.yurt(262, 335, .34, "#2f7fc8")}
  <g transform="translate(108,382) scale(.36)">${A.person("cvE", { robe: "url(#gRed)", hat: "takiya", hair: "braids", lashes: true, trim: "#ffd76a", collar: "#fffaf0" })}</g>
  <g transform="translate(192,382) scale(-.36,.36)">${A.person("cvK", { robe: "url(#gBlue)", hat: "kalpak", hair: "short", trim: "#ffd76a", belt: "#5a3a1a" })}</g>
  <g transform="translate(150,250)">${A.heart("cvH", .5)}</g>
  ${A.ornamentCorner(22, 22, .4, 0, "#c9972c")}${A.ornamentCorner(278, 22, .4, 90, "#c9972c")}${A.ornamentCorner(278, 378, .4, 180, "#c9972c")}${A.ornamentCorner(22, 378, .4, 270, "#c9972c")}`;
$("#openBook").onclick = () => { $("#book3d").classList.add("open"); setTimeout(() => go(1), 950); };
$("#book3d").onclick = () => $("#openBook").click();

/* ---------------- Тақырыптық фон безендірулері ---------------- */
const KZM = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];
const KZD = ["жексенбі", "дүйсенбі", "сейсенбі", "сәрсенбі", "бейсенбі", "жұма", "сенбі"];
const DECO = {
  start: () => `
    <svg class="deco" style="right:-70px;top:-70px;width:360px" viewBox="0 0 360 360"><g class="sunrays">${Array.from({ length: 18 }, (_, i) => `<path d="M180,40 L192,-20 L168,-20 Z" fill="#ffd970" opacity=".55" transform="rotate(${i * 20},180,180)"/>`).join("")}</g>
      <circle cx="180" cy="180" r="150" fill="url(#gSunGlow)"/><circle cx="180" cy="180" r="92" fill="url(#gSun)"/></svg>
    <svg class="deco" style="right:300px;top:12px;width:100px" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="92" fill="#fffdf6" stroke="url(#gGoldH)" stroke-width="10"/>
      ${Array.from({ length: 12 }, (_, i) => `<rect x="97" y="18" width="6" height="${i % 3 ? 10 : 18}" rx="3" fill="${i % 3 ? "#c9b68a" : "#1f5e8c"}" transform="rotate(${i * 30},100,100)"/>`).join("")}
      <rect class="ck-h" x="95" y="52" width="10" height="52" rx="5" fill="#1f5e8c"/><rect class="ck-m" x="97" y="30" width="6" height="74" rx="3" fill="#2a2418"/>
      <rect class="ck-s" x="99" y="24" width="2" height="88" fill="#b8323f"/><circle cx="100" cy="100" r="7" fill="url(#gGold)"/></svg>`,
  book: () => `
    <svg class="deco" style="right:24px;top:18px;width:150px" viewBox="0 0 150 160"><rect x="5" y="14" width="140" height="140" rx="16" fill="#fff" stroke="#e8d6a6" stroke-width="3"/>
      <path d="M5,30 a16,16 0 0 1 16,-16 h108 a16,16 0 0 1 16,16 v20 h-140 Z" fill="#b8323f"/>
      <rect x="35" y="4" width="8" height="22" rx="4" fill="#8f6614"/><rect x="107" y="4" width="8" height="22" rx="4" fill="#8f6614"/>
      <text class="cal-m" x="75" y="44" text-anchor="middle" font-family="PT Sans" font-weight="700" font-size="17" fill="#fff"></text>
      <text class="cal-d" x="75" y="112" text-anchor="middle" font-family="PT Serif" font-weight="700" font-size="56" fill="#2a2418"></text>
      <text class="cal-w" x="75" y="140" text-anchor="middle" font-family="PT Sans" font-weight="700" font-size="16" fill="#5b4f38"></text></svg>
    <svg class="deco floaty" style="right:10px;bottom:30px;width:330px" viewBox="0 0 330 200">
      <ellipse cx="165" cy="186" rx="150" ry="12" fill="#000" opacity=".12"/>
      <path d="M165,40 Q100,10 20,28 L20,170 Q100,152 165,180 Z" fill="#fffdf6" stroke="#d9c393" stroke-width="3"/>
      <path d="M165,40 Q230,10 310,28 L310,170 Q230,152 165,180 Z" fill="#fff8ea" stroke="#d9c393" stroke-width="3"/>
      <path d="M165,40 L165,180" stroke="#c9a85c" stroke-width="3"/>
      ${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M40,${58 + k * 18} Q95,${48 + k * 18} 148,${62 + k * 18}" stroke="#c8b78f" stroke-width="3" fill="none"/><path d="M182,${62 + k * 18} Q235,${48 + k * 18} 290,${58 + k * 18}" stroke="#c8b78f" stroke-width="3" fill="none"/>`).join("")}
      <path d="M232,30 L232,96 L244,86 L256,96 L256,26" fill="#b8323f"/></svg>`,
  booklite: () => `
    <svg class="deco" style="right:30px;top:12px;width:170px;opacity:.85" viewBox="0 0 330 200">
      <path d="M165,40 Q100,10 20,28 L20,170 Q100,152 165,180 Z" fill="#fffdf6" stroke="#d9c393" stroke-width="5"/>
      <path d="M165,40 Q230,10 310,28 L310,170 Q230,152 165,180 Z" fill="#fff8ea" stroke="#d9c393" stroke-width="5"/>
      ${[0, 1, 2, 3, 4].map((k) => `<path d="M40,${62 + k * 22} Q95,${52 + k * 22} 148,${66 + k * 22}" stroke="#c8b78f" stroke-width="5" fill="none"/><path d="M182,${66 + k * 22} Q235,${52 + k * 22} 290,${62 + k * 22}" stroke="#c8b78f" stroke-width="5" fill="none"/>`).join("")}
      <path d="M232,30 L232,96 L244,86 L256,96 L256,26" fill="#b8323f"/></svg>`,
  pair: () => `
    <svg class="deco" style="left:0;bottom:0;width:300px" viewBox="0 0 300 240">${A.yurt(80, 220, .9)}<g transform="translate(215,232) scale(.48)">${A.person("dpK", { robe: "url(#gBlue)", hat: "kalpak", hair: "short", trim: "#ffd76a", belt: "#5a3a1a" })}</g></svg>
    <svg class="deco" style="right:0;bottom:0;width:300px" viewBox="0 0 300 240"><g fill="#bcdcf1">${[[150, 70, 50], [205, 40, 45], [255, 90, 40]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${240 - y}" rx="4"/>`).join("")}</g>
      <g transform="translate(80,232) scale(-.48,.48)">${A.person("dpG", { robe: "url(#gNavy)", short: true, hair: "pony", lashes: true, collar: "#fff", legs: "#1e2a4a" })}</g></svg>
    <svg class="deco" style="left:46%;top:14px;width:8%" viewBox="0 0 100 60"><circle cx="20" cy="30" r="18" fill="url(#gSun)"/><circle cx="80" cy="30" r="16" fill="url(#gMoon)"/><path d="M40,30 h20" stroke="#c9b68a" stroke-width="4" stroke-dasharray="4 4"/></svg>`,
  fix: () => `
    <svg class="deco" style="left:-30px;bottom:-20px;width:240px;opacity:.25" viewBox="0 0 200 320">${hourglassSVG("dhg")}</svg>
    <svg class="deco" style="right:0;top:0;width:100%;height:100%" viewBox="0 0 1000 600" preserveAspectRatio="none">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${(i * 89) % 600}" r="${2 + (i % 3)}" fill="#e6b53e" opacity=".35"/>`).join("")}</svg>`,
  values: () => `
    <svg class="deco floaty" style="right:30px;bottom:30px;width:260px" viewBox="0 0 260 240">
      <rect x="124" y="40" width="12" height="170" fill="url(#gGoldH)"/><path d="M80,215 L180,215 L160,196 L100,196 Z" fill="url(#gGold)"/>
      <rect x="30" y="36" width="200" height="10" rx="5" fill="url(#gGold)"/><circle cx="130" cy="40" r="12" fill="url(#gGold)"/>
      <path d="M40,46 L15,110 M40,46 L65,110 M220,46 L195,110 M220,46 L245,110" stroke="#a8741a" stroke-width="2"/>
      <path d="M5,110 Q40,135 75,110 Z M185,110 Q220,135 255,110 Z" fill="url(#gGold)"/>
      <g transform="translate(40,94)">${A.heart("dvh1", .4)}</g>
      <path transform="translate(208,72) scale(1.3)" d="M10 2l12 4v10c0 8-6 13-12 16C4 29-2 24-2 16V6z" fill="#7fc98a" stroke="#2f6b3c" stroke-width="2"/></svg>`,
  solo: () => `
    <svg class="deco" style="right:24px;top:16px;width:130px" viewBox="0 0 130 150"><path d="M20,140 h90" stroke="#8f6614" stroke-width="8" stroke-linecap="round"/><path d="M65,140 L65,70 L100,30" stroke="#4d9fd6" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M80,18 L122,40 L104,62 Z" fill="#f1d48a" stroke="#c9972c" stroke-width="3"/><circle cx="100" cy="60" r="26" fill="url(#gGlow)" opacity=".8"/></svg>`,
  reflect: () => `
    <svg class="deco" style="left:0;top:0;width:100%;height:42%" viewBox="0 0 1000 250" preserveAspectRatio="none">${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 173) % 1000}" cy="${(i * 53) % 220}" r="${1.5 + (i % 3)}" fill="#c9b9f0" opacity=".7"/>`).join("")}</svg>`,
};
function hourglassSVG(id) {
  return `<g id="${id}">
    <rect x="20" y="8" width="160" height="20" rx="8" fill="url(#gGold)"/><rect x="20" y="292" width="160" height="20" rx="8" fill="url(#gGold)"/>
    <rect x="28" y="26" width="10" height="268" fill="url(#gGoldH)"/><rect x="162" y="26" width="10" height="268" fill="url(#gGoldH)"/>
    <path d="M50,28 L150,28 Q150,110 104,160 Q150,210 150,292 L50,292 Q50,210 96,160 Q50,110 50,28 Z" fill="#eef8ff" fill-opacity=".75" stroke="#bcdcf1" stroke-width="4"/>
    <clipPath id="${id}-top"><path d="M54,32 L146,32 Q146,110 100,158 Q54,110 54,32 Z"/></clipPath>
    <clipPath id="${id}-bot"><path d="M100,162 Q146,210 146,288 L54,288 Q54,210 100,162 Z"/></clipPath>
    <rect id="${id}-st" clip-path="url(#${id}-top)" x="40" y="70" width="120" height="100" fill="url(#sandG)"/>
    <rect id="${id}-sb" clip-path="url(#${id}-bot)" x="40" y="250" width="120" height="60" fill="url(#sandG)"/>
    <rect id="${id}-stream" x="98.5" y="158" width="3" height="128" fill="#e0a93a" opacity="0"/>
    <path d="M60,40 Q62,100 92,150" stroke="#fff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/></g>`;
}
pages.forEach((p) => {
  const th = p.dataset.theme; if (!th || !DECO[th]) return;
  const bg = document.createElement("div"); bg.className = "bg"; bg.innerHTML = DECO[th]();
  p.insertBefore(bg, p.firstChild);
});
const now0 = new Date();
$$(".cal-m").forEach((e) => (e.textContent = KZM[now0.getMonth()]));
$$(".cal-d").forEach((e) => (e.textContent = now0.getDate()));
$$(".cal-w").forEach((e) => (e.textContent = KZD[now0.getDay()]));
function tickClock() {
  const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  $$(".ck-h").forEach((e) => e.setAttribute("transform", `rotate(${h * 30},100,100)`));
  $$(".ck-m").forEach((e) => e.setAttribute("transform", `rotate(${m * 6},100,100)`));
  $$(".ck-s").forEach((e) => e.setAttribute("transform", `rotate(${s * 6},100,100)`));
}
tickClock(); setInterval(tickClock, 1000);

/* ---------------- Ұшқындар ---------------- */
function sparkle(x, y, n = 14, chars = ["✨", "☀️", "⭐", "💛"]) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("div"); s.className = "sparkle"; s.textContent = chars[i % chars.length];
    s.style.left = x + "px"; s.style.top = y + "px";
    const a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 140;
    s.style.setProperty("--dx", Math.cos(a) * r + "px"); s.style.setProperty("--dy", Math.sin(a) * r + "px");
    document.body.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
}
function beep(ok) {
  try {
    const C = beep.c || (beep.c = new (window.AudioContext || window.webkitAudioContext)());
    const o = C.createOscillator(), g = C.createGain(); o.connect(g); g.connect(C.destination);
    o.type = "sine"; o.frequency.value = ok ? 880 : 220; g.gain.setValueAtTime(.12, C.currentTime); g.gain.exponentialRampToValueAtTime(.001, C.currentTime + .35);
    o.start(); o.stop(C.currentTime + .36);
  } catch (e) {}
}

/* ---------------- «Иә» ойыны ---------------- */
const YES_Q = [
  "Сабақтың мақсатына жетеміз бе?",
  "Бүгінгі сабаққа белсене қатысамыз ба?",
  "Көңіл-күйіміз жақсы бола ма?",
  "Топтық, жұптық, өздік тапсырмаларды жүйелі орындаймыз ба?",
  "Бір-бірімізге құрмет көрсетеміз бе?"
];
let yesI = 0;
$("#yesSun").innerHTML = `<g>${YES_Q.map((_, i) => `<g class="ray" id="ray${i}" transform="rotate(${i * 72},220,220)" fill="#f3e6c4"><path d="M220,18 L268,120 Q220,104 172,120 Z" stroke="#e3cf9b" stroke-width="3"/><text x="220" y="92" text-anchor="middle" font-family="PT Serif" font-weight="700" font-size="34" fill="#8f6614" transform="rotate(${-i * 72},220,80)">${i + 1}</text></g>`).join("")}</g>
  <circle class="core" id="yesCore" cx="220" cy="220" r="100" fill="url(#gSun)" stroke="#e2b34a" stroke-width="5" style="filter:saturate(.5)"/>
  <ellipse cx="185" cy="205" rx="10" ry="14" fill="#5a3a10"/><ellipse cx="255" cy="205" rx="10" ry="14" fill="#5a3a10"/><circle cx="189" cy="200" r="4" fill="#fff"/><circle cx="259" cy="200" r="4" fill="#fff"/>
  <ellipse cx="165" cy="238" rx="14" ry="8" fill="#ff8a7a" opacity=".5"/><ellipse cx="275" cy="238" rx="14" ry="8" fill="#ff8a7a" opacity=".5"/>
  <path id="yesMouth" d="M190,250 Q220,262 250,250" stroke="#8a3a10" stroke-width="6" fill="none" stroke-linecap="round"/>`;
function renderYes() {
  const done = yesI >= YES_Q.length;
  $("#yesNum").textContent = done ? "5 / 5 ✓" : `${yesI + 1} / ${YES_Q.length}`;
  $("#yesQ").textContent = done ? "Керемет! Бәріміз — бір командамыз. Сабағымызды бастайық!" : YES_Q[yesI];
  $("#yesQ").classList.remove("pop"); void $("#yesQ").offsetWidth; $("#yesQ").classList.add("pop");
  $("#yesBtn").style.display = done ? "none" : "";
  YES_Q.forEach((_, i) => $("#ray" + i).classList.toggle("lit", i < yesI));
  $("#yesDots").innerHTML = YES_Q.map((_, i) => `<i class="${i < yesI ? "on" : ""}"></i>`).join("");
  $("#yesCore").style.filter = `saturate(${0.5 + yesI * 0.12}) brightness(${1 + yesI * 0.03})`;
  $("#yesMouth").setAttribute("d", `M185,248 Q220,${258 + yesI * 6} 255,248`);
}
$("#yesBtn").onclick = (e) => { yesI++; renderYes(); beep(true); sparkle(e.clientX, e.clientY); if (yesI >= YES_Q.length) { const r = $("#yesSun").getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2, 30); } };
$("#yesReset").onclick = () => { yesI = 0; renderYes(); };
renderYes();

/* ---------------- Сұрақ дөңгелегі ---------------- */
const WQ = [
  "Пікіріңде қай сыншының ойына сүйендің? Неге?",
  "Дастанның қай тұсы саған ең әсерлі болды?",
  "Кеңгірбай бидің шешіміне сенің көзқарасың қандай?",
  "Еңлік бейнесін бір сөзбен сипатта. Неге бұл сөз?",
  "Пікіріңді бір сөйлеммен түйіндеші.",
  "Сен автор болсаң, дастанға не қосар едің?"
];
const WCOL = ["#f6d98e", "#bfe0f3", "#f3c4c4", "#cfe8c9", "#ffe6b3", "#d9d2f3"];
(function drawWheel() {
  const cx = 200, cy = 200, r = 190; let h = "";
  WQ.forEach((q, i) => {
    const a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180;
    h += `<path d="M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 0 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z" fill="${WCOL[i]}" stroke="#fff" stroke-width="4"/>`;
    const am = (i * 60 + 30 - 90) * Math.PI / 180;
    h += `<text x="${cx + 125 * Math.cos(am)}" y="${cy + 125 * Math.sin(am) + 16}" text-anchor="middle" font-family="PT Serif" font-weight="700" font-size="46" fill="#5b4f38">${i + 1}</text>`;
  });
  h += `<circle cx="200" cy="200" r="194" fill="none" stroke="url(#gGoldH)" stroke-width="10"/><circle cx="200" cy="200" r="34" fill="url(#gGold)"/><text x="200" y="211" text-anchor="middle" font-size="30">?</text>`;
  $("#wheel").innerHTML = h;
})();
let wRot = 0, spinning = false;
$("#spinBtn").onclick = () => {
  if (spinning) return; spinning = true; $("#wheelQ").textContent = "...";
  wRot += 1440 + Math.floor(Math.random() * 360);
  $("#wheel").style.transform = `rotate(${wRot}deg)`;
  setTimeout(() => {
    const at = (360 - (wRot % 360)) % 360, idx = Math.floor(at / 60) % 6;
    $("#wheelQ").textContent = `${idx + 1}. ${WQ[idx]}`; spinning = false; beep(true);
  }, 3250);
};
let hotUsed = [];
$("#hotPick").onclick = () => {
  const names = J.students.map((s) => s.name);
  let pool = names.filter((n) => !hotUsed.includes(n));
  if (!pool.length) { hotUsed = []; pool = names; }
  const n = pool[Math.floor(Math.random() * pool.length)]; hotUsed.push(n);
  $("#hotWho").textContent = n; $("#hotWho").classList.remove("pop"); void $("#hotWho").offsetWidth; $("#hotWho").classList.add("pop");
};

/* ---------------- Әділ таразы: дауыс беру ---------------- */
let votes = store.get("votes", [0, 0, 0]);
function renderVotes() { $$("#vote button").forEach((b, i) => (b.querySelector(".c").textContent = votes[i])); }
$$("#vote button").forEach((b) => (b.onclick = (e) => { votes[b.dataset.v]++; store.set("votes", votes); renderVotes(); sparkle(e.clientX, e.clientY, 6, ["⚖️", "✨"]); }));
$("#voteReset").onclick = () => { votes = [0, 0, 0]; store.set("votes", votes); renderVotes(); };
renderVotes();

/* ---------------- Кітаппен жұмыс: үлгі жауап ---------------- */
$("#showAns").onclick = () => $("#cmpTable").classList.toggle("show-ans");

/* ---------------- Құндылықтар таразысы (жұптық) ---------------- */
const VALS = [
  ["Қалың мал", "L"], ["Мал-мүлік", "L"], ["Жер-жайылым", "L"], ["Байлық-дәулет", "L"],
  ["Махаббат", "R"], ["Адалдық", "R"], ["Ар-ождан", "R"], ["Ерік-бостандық", "R"], ["Әділдік", "R"], ["Ата-ана разылығы", "R"], ["Ел тыныштығы", "R"], ["Ру намысы", "*"]
];
let vPos = store.get("vpos", {});
function renderScale() {
  const L = VALS.filter(([n]) => vPos[n] === "L").map(([n]) => n), R = VALS.filter(([n]) => vPos[n] === "R").map(([n]) => n);
  const ang = Math.max(-16, Math.min(16, -(L.length - R.length) * 5));
  const rad = ang * Math.PI / 180, ex = 280 * Math.cos(rad), ey = 280 * Math.sin(rad);
  const pan = (x, y, label, col, items) => `<g transform="translate(${x},${y})"><path d="M0,0 L-70,110 M0,0 L70,110" stroke="#a8741a" stroke-width="2.5"/>
    ${items.slice(0, 5).map((n, k) => `<text x="0" y="${100 - k * 20}" text-anchor="middle" font-family="PT Sans" font-weight="700" font-size="17" fill="${col}">${esc(n)}</text>`).join("")}
    <path d="M-95,110 Q0,160 95,110 Z" fill="url(#gGold)"/><text x="0" y="150" text-anchor="middle" font-family="PT Sans" font-weight="700" font-size="19" fill="${col}">${label}</text></g>`;
  $("#valScale").innerHTML = `<rect x="394" y="70" width="12" height="210" fill="url(#gGoldH)"/><path d="M340,290 L460,290 L440,270 L360,270 Z" fill="url(#gGold)"/>
    <g transform="rotate(${ang},400,70)"><rect x="120" y="64" width="560" height="12" rx="6" fill="url(#gGold)"/></g><circle cx="400" cy="70" r="14" fill="url(#gGold)"/>
    ${pan(400 - ex, 70 - ey, "МАТЕРИАЛДЫҚ", "#8f6614", L)}${pan(400 + ex, 70 + ey, "РУХАНИ", "#a3283a", R)}`;
  $("#vchips").innerHTML = VALS.map(([n]) => `<span class="vchip ${vPos[n] === "L" ? "inL" : vPos[n] === "R" ? "inR" : ""}" data-n="${esc(n)}"><button class="toL" data-side="L" title="Материалдық">◀</button>${esc(n)}<button class="toR" data-side="R" title="Рухани">▶</button></span>`).join("");
}
$("#vchips").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-side]"); if (!b) return;
  const n = b.parentElement.dataset.n; vPos[n] = vPos[n] === b.dataset.side ? undefined : b.dataset.side;
  store.set("vpos", vPos); renderScale();
});
$("#checkVals").onclick = () => {
  let good = 0, placed = 0;
  $$("#vchips .vchip").forEach((c) => {
    const n = c.dataset.n, want = VALS.find((v) => v[0] === n)[1], got = vPos[n];
    if (!got) return; placed++;
    const ok = want === "*" || want === got; if (ok) good++;
    c.classList.add(ok ? "good" : "bad");
  });
  toast(placed ? `${good} / ${placed} дұрыс. «Ру намысы» — талқылаңдар: ол қай жаққа тартады?` : "Алдымен құндылықтарды таразыға қойыңдар");
};
$("#resetVals").onclick = () => { vPos = {}; store.set("vpos", vPos); renderScale(); };
renderScale();
$("#makePairs").onclick = () => {
  const n = J.students.map((s) => s.name).sort(() => Math.random() - 0.5); const out = [];
  while (n.length) {
    if (n.length === 3) { out.push(`${n[0]} (А) · ${n[1]} (Б) · ${n[2]} (Әділ төреші)`); n.splice(0, 3); }
    else if (n.length === 1) { out.push(`${n[0]} (А) · мұғалім (Б)`); n.splice(0, 1); }
    else { out.push(`${n[0]} (А) · ${n[1]} (Б)`); n.splice(0, 2); }
  }
  $("#pairsOut").innerHTML = out.map((p) => `<span class="pp pop">${esc(p)}</span>`).join("");
};

/* ---------------- ПОПС + таймер ---------------- */
$("#popsHelp").onclick = () => $("#pops").classList.toggle("help");
let tLeft = 300, tInt = null;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
$("#soloStart").onclick = () => {
  if (tInt) { clearInterval(tInt); tInt = null; $("#soloStart").textContent = "▶ Жалғастыру"; return; }
  $("#soloStart").textContent = "⏸ Кідірту";
  tInt = setInterval(() => {
    tLeft--; $("#soloTimer").textContent = fmt(Math.max(0, tLeft));
    $("#soloTimer").style.color = tLeft <= 30 ? "var(--red)" : "";
    if (tLeft <= 0) { clearInterval(tInt); tInt = null; beep(false); toast("Уақыт бітті! Қаламдарды қойыңдар."); $("#soloStart").textContent = "▶ Бастау"; }
  }, 1000);
};
$("#soloReset").onclick = () => { clearInterval(tInt); tInt = null; tLeft = 300; $("#soloTimer").textContent = fmt(tLeft); $("#soloTimer").style.color = ""; $("#soloStart").textContent = "▶ Бастау"; };

/* ---------------- «Алтын құмсағат» ойыны ---------------- */
const DECK = [
  ["Өмірде болған нақты оқиғаға негізделген", "new"],
  ["Авторы белгілі ақын — Шәкәрім", "new"],
  ["Қақтығыс — адам мен ескі ру заңы арасында", "new"],
  ["Автор әділетсіз үкімге ашық баға береді", "new"],
  ["Кейіпкерлердің ішкі сезімі терең суреттеледі", "new"],
  ["Нақты тарихи тұлға — Кеңгірбай би бейнеленеді", "new"],
  ["Авторы белгісіз, ауыздан-ауызға тараған", "old"],
  ["Кейіпкерлер — ғажайып күшті идеал батырлар", "old"],
  ["Ғашықтарға жеке жауыз кейіпкер кедергі жасайды", "old"],
  ["Оқиға аңыз-әпсанаға негізделеді", "old"],
  ["Қиял-ғажайып, ертегілік оқиғалар кездеседі", "old"],
  ["Жыршы оқиғаға өз бағасын ашық айтпайды", "old"]
];
$("#hourglass").innerHTML = hourglassSVG("hg");
const G = { cards: [], i: 0, res: [], t0: 0, raf: 0, dur: 40000, on: false };
function setSand(p) { // p: 0 → 1 (өткен уақыт)
  const top = $("#hg-st"), bot = $("#hg-sb");
  top.setAttribute("y", 70 + p * 90); bot.setAttribute("y", 250 - p * 92);
  $("#hg-stream").setAttribute("opacity", G.on && p < 1 ? 1 : 0);
}
setSand(0);
function gNext() {
  if (G.i >= G.cards.length) return gEnd();
  $("#gSt").textContent = G.cards[G.i][0];
  $("#gameCard").className = "gcard pop"; $("#gBtns").style.display = "";
}
function gEnd(timeout) {
  G.on = false; cancelAnimationFrame(G.raf); $("#gBtns").style.display = "none";
  const ok = G.res.filter(Boolean).length;
  $("#gSt").textContent = timeout ? "⏳ Құм таусылды!" : "Ойын аяқталды!";
  $("#gameCard").className = "gcard";
  const pl = $("#gPlayer").value, st = J.students.find((s) => s.name === pl);
  $("#gRes").innerHTML = `${esc(pl)}: <b>${ok} / ${G.cards.length}</b> дұрыс. ${ok >= 3 ? "Дескриптор орындалды ✓" : "Келесіде міндетті түрде шығады!"}` +
    (st ? ` <button class="tb gold" id="gGive">Журналға ${ok >= 3 ? 1 : 0} балл қою</button>` : "");
  if (st) $("#gGive").onclick = () => { st.s.t5 = ok >= 3 ? 1 : 0; saveJ(); renderAll(); toast(`${pl}: 5-тапсырмаға ${st.s.t5} балл қойылды`); };
  if (ok >= 3) { const r = $("#gameCard").getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + 40, 20, ["⭐", "✨", "🏆"]); }
  setSand(1);
}
$("#gStart").onclick = () => {
  const nw = DECK.filter((d) => d[1] === "new").sort(() => Math.random() - .5).slice(0, 2);
  const od = DECK.filter((d) => d[1] === "old").sort(() => Math.random() - .5).slice(0, 2);
  Object.assign(G, { cards: [...nw, ...od].sort(() => Math.random() - .5), i: 0, res: [], t0: performance.now(), on: true });
  $("#gRes").textContent = ""; $("#gDots").innerHTML = G.cards.map(() => "<i></i>").join("");
  cancelAnimationFrame(G.raf);
  const loop = (t) => { const p = Math.min(1, (t - G.t0) / G.dur); setSand(p); if (p >= 1 && G.on) return gEnd(true); if (G.on) G.raf = requestAnimationFrame(loop); };
  G.raf = requestAnimationFrame(loop); gNext();
};
$("#gBtns").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]"); if (!b || !G.on) return;
  const ok = b.dataset.a === G.cards[G.i][1]; G.res.push(ok);
  $$("#gDots i")[G.i].className = ok ? "ok" : "no";
  $("#gameCard").className = "gcard " + (ok ? "ok" : "no"); beep(ok);
  $("#gBtns").style.display = "none";
  $("#gSt").textContent = ok ? "✓ Дұрыс!" : `✗ Бұл — ${G.cards[G.i][1] === "new" ? "Шәкәрімнің жаңашылдығы" : "дәстүрлі жырларға тән"}`;
  G.i++; setTimeout(() => { if (G.on) gNext(); }, 900);
});

/* ---------------- Рефлексия: мәңгілік тас ---------------- */
let lampSel = null;
$$("#lamps button").forEach((b) => (b.onclick = () => { lampSel = b.dataset.l; $$("#lamps button").forEach((x) => x.classList.toggle("on", x === b)); }));
function renderStone() {
  const r = store.get("refl", []);
  $("#stoneList").innerHTML = r.length ? r.map((e) => `<div class="eng">${e.lamp ? `<span class="lamp" style="background:${LAMP[e.lamp][0]};color:${LAMP[e.lamp][0]}"></span>` : ""}<b>${esc(e.name)}:</b> ${esc(e.text)}</div>`).join("")
    : `<p class="muted" style="text-align:center">Әзірге бос. Бірінші болып жаз!</p>`;
}
$("#rAdd").onclick = () => {
  const text = $("#rText").value.trim(); if (!text) { toast("Алдымен сөйлеміңді жаз"); return; }
  const r = store.get("refl", []); r.push({ name: $("#rPlayer").value, text, lamp: lampSel, time: Date.now() }); store.set("refl", r);
  $("#rText").value = ""; lampSel = null; $$("#lamps button").forEach((x) => x.classList.remove("on"));
  renderStone(); renderJournal(); const s = $(".stone").getBoundingClientRect(); sparkle(s.left + s.width / 2, s.top + 80, 10, ["🪨", "✨"]);
};
$("#rClear").onclick = async () => { if (await ask("Тастағы барлық жазу өшірілсін бе?")) { store.set("refl", []); renderStone(); renderJournal(); } };
renderStone();

/* ---------------- Бастау ---------------- */
renderAll();
const startId = location.hash.slice(1);
const si = pages.findIndex((p) => p.dataset.id === startId);
show(si > 0 ? si : 0);
})();
