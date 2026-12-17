/* Суреттер: барлығы SVG-мен салынған (авторлық графика) */
{
const R = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');

/* ---------- градиенттер мен иконкалар ---------- */
const defs = `
<defs>
 <radialGradient id="gSun" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fff7b8"/><stop offset=".5" stop-color="#ffd84a"/><stop offset="1" stop-color="#f39c00"/></radialGradient>
 <radialGradient id="gPetal" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff2f7"/><stop offset=".55" stop-color="#ff9cc5"/><stop offset="1" stop-color="#ee4f8d"/></radialGradient>
 <radialGradient id="gCore" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff4a8"/><stop offset=".6" stop-color="#ffc21c"/><stop offset="1" stop-color="#e48500"/></radialGradient>
 <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd56b"/><stop offset=".5" stop-color="#f6861f"/><stop offset="1" stop-color="#cf3f17"/></linearGradient>
 <linearGradient id="gLeafG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f08a"/><stop offset=".55" stop-color="#5dbb3f"/><stop offset="1" stop-color="#2f8a3a"/></linearGradient>
 <radialGradient id="gApple" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ffa08f"/><stop offset=".5" stop-color="#ee3b2e"/><stop offset="1" stop-color="#ad1d17"/></radialGradient>
 <radialGradient id="gMic" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3c6"/><stop offset=".55" stop-color="#ffc94a"/><stop offset="1" stop-color="#df8b00"/></radialGradient>
 <linearGradient id="gMicH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b296f7"/><stop offset=".5" stop-color="#7f52e0"/><stop offset="1" stop-color="#5a33b8"/></linearGradient>
 <radialGradient id="gStar" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff8c4"/><stop offset=".55" stop-color="#ffd23f"/><stop offset="1" stop-color="#f09a0c"/></radialGradient>
 <radialGradient id="gWhite" cx=".33" cy=".28" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f6f1ea"/><stop offset="1" stop-color="#d8cde6"/></radialGradient>
 <linearGradient id="gScreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d4263"/><stop offset="1" stop-color="#1d2036"/></linearGradient>
 <radialGradient id="gOrange" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffc58a"/><stop offset=".6" stop-color="#f6852a"/><stop offset="1" stop-color="#d65f10"/></radialGradient>
 <radialGradient id="gSkin" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ffe9d4"/><stop offset=".65" stop-color="#f8c9a0"/><stop offset="1" stop-color="#e9a97c"/></radialGradient>
 <radialGradient id="gSnowB" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1ecfb"/><stop offset="1" stop-color="#cfc2ee"/></radialGradient>
 <radialGradient id="gGreen" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b9ef86"/><stop offset=".6" stop-color="#5fbf43"/><stop offset="1" stop-color="#358f33"/></radialGradient>
 <radialGradient id="gPink" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe6f0"/><stop offset=".6" stop-color="#ffa8cb"/><stop offset="1" stop-color="#e9679d"/></radialGradient>
 <radialGradient id="gAut" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#f48a26"/><stop offset="1" stop-color="#c9501a"/></radialGradient>
 <radialGradient id="gRed" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffab7a"/><stop offset=".6" stop-color="#e65a2e"/><stop offset="1" stop-color="#a8331a"/></radialGradient>
 <radialGradient id="gHeart" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9fae"/><stop offset=".6" stop-color="#ef3f5c"/><stop offset="1" stop-color="#b81f3c"/></radialGradient>
</defs>`;

const snowArm = (w, c) => `<path d="M50 50 V9 M50 24 L40 15 M50 24 L60 15 M50 36 L42 30 M50 36 L58 30" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const symbols = `
<symbol id="i-sun" viewBox="0 0 100 100">
 <g fill="#ffb703">${R(12, i => `<rect x="46.5" y="1" width="7" height="17" rx="3.5" transform="rotate(${i * 30} 50 50)"/>`)}</g>
 <circle cx="50" cy="50" r="28" fill="url(#gSun)"/>
 <ellipse cx="40" cy="39" rx="9" ry="6" fill="#fff" opacity=".6"/>
 <ellipse cx="41" cy="52" rx="3" ry="4" fill="#7a4a12"/><ellipse cx="59" cy="52" rx="3" ry="4" fill="#7a4a12"/>
 <path d="M42 61 q8 7 16 0" stroke="#7a4a12" stroke-width="3" fill="none" stroke-linecap="round"/>
 <circle cx="35" cy="60" r="4.5" fill="#ff7a59" opacity=".5"/><circle cx="65" cy="60" r="4.5" fill="#ff7a59" opacity=".5"/>
</symbol>
<symbol id="i-flower" viewBox="0 0 100 100">
 <path d="M50 70 Q48 86 50 98" stroke="#3f9a3c" stroke-width="5" fill="none"/>
 <path d="M50 88 Q30 76 26 86 Q38 96 50 90Z" fill="url(#gLeafG)"/>
 ${R(5, i => `<ellipse cx="50" cy="26" rx="15" ry="21" fill="url(#gPetal)" transform="rotate(${i * 72} 50 47)"/>`)}
 <circle cx="50" cy="47" r="14" fill="url(#gCore)"/>
 <ellipse cx="45" cy="42" rx="5" ry="3.5" fill="#fff" opacity=".65"/>
</symbol>
<symbol id="i-leaf" viewBox="0 0 100 100">
 <path d="M50 5 C73 19 88 42 81 64 C76 82 61 90 50 95 C39 90 24 82 19 64 C12 42 27 19 50 5Z" fill="url(#gLeaf)"/>
 <path d="M50 14 V97 M50 38 L67 28 M50 55 L72 45 M50 38 L33 28 M50 55 L28 45 M50 71 L65 63 M50 71 L35 63" stroke="#b33d10" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".7"/>
 <ellipse cx="37" cy="34" rx="7" ry="12" fill="#fff" opacity=".35" transform="rotate(-25 37 34)"/>
</symbol>
<symbol id="i-leafg" viewBox="0 0 100 100">
 <path d="M50 5 C73 19 88 42 81 64 C76 82 61 90 50 95 C39 90 24 82 19 64 C12 42 27 19 50 5Z" fill="url(#gLeafG)"/>
 <path d="M50 14 V97 M50 38 L67 28 M50 55 L72 45 M50 38 L33 28 M50 55 L28 45" stroke="#2c7a2f" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"/>
 <ellipse cx="37" cy="34" rx="7" ry="12" fill="#fff" opacity=".35" transform="rotate(-25 37 34)"/>
</symbol>
<symbol id="i-snow" viewBox="0 0 100 100">
 ${R(6, i => `<g transform="rotate(${i * 60} 50 50)">${snowArm(10, '#b6a2ea')}</g>`)}
 ${R(6, i => `<g transform="rotate(${i * 60} 50 50)">${snowArm(5.5, '#ffffff')}</g>`)}
 <circle cx="50" cy="50" r="9" fill="url(#gSnowB)" stroke="#b6a2ea" stroke-width="2"/>
</symbol>
<symbol id="i-apple" viewBox="0 0 100 100">
 <path d="M50 30 C35 18 12 26 14 52 C16 78 36 94 50 86 C64 94 84 78 86 52 C88 26 65 18 50 30Z" fill="url(#gApple)"/>
 <path d="M50 30 C50 20 52 12 56 7" stroke="#6b3e1f" stroke-width="4.5" fill="none" stroke-linecap="round"/>
 <path d="M54 18 C62 5 78 7 81 11 C73 20 62 22 54 18Z" fill="url(#gLeafG)"/>
 <ellipse cx="31" cy="45" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(20 31 45)"/>
</symbol>
<symbol id="i-book" viewBox="0 0 100 100">
 <path d="M6 24 Q30 14 50 25 Q70 14 94 24 V82 Q70 72 50 83 Q30 72 6 82Z" fill="#e8553e"/>
 <path d="M12 24 Q30 17 48 27 V78 Q30 69 12 75Z" fill="#fffaf0"/>
 <path d="M88 24 Q70 17 52 27 V78 Q70 69 88 75Z" fill="#fff1d6"/>
 <path d="M20 37 Q30 33 41 38 M20 48 Q30 44 41 49 M20 59 Q30 55 41 60 M59 38 Q70 33 80 37 M59 49 Q70 44 80 48" stroke="#d9c4a3" stroke-width="3.2" fill="none" stroke-linecap="round"/>
</symbol>
<symbol id="i-mic" viewBox="0 0 100 130">
 <rect x="38" y="56" width="24" height="68" rx="11" fill="url(#gMicH)"/>
 <rect x="34" y="52" width="32" height="12" rx="5" fill="#5a33b8"/>
 <circle cx="50" cy="32" r="28" fill="url(#gMic)"/>
 <path d="M28 28 H72 M27 38 H73 M34 18 H66 M50 5 V59 M38 9 V56 M62 9 V56" stroke="#c77d00" stroke-width="1.6" opacity=".45"/>
 <ellipse cx="40" cy="20" rx="9" ry="6" fill="#fff" opacity=".7"/>
</symbol>
<symbol id="i-star" viewBox="0 0 100 100">
 <path d="M50 6 L62 36 L94 38 L69 58 L78 90 L50 72 L22 90 L31 58 L6 38 L38 36Z" fill="url(#gStar)" stroke="#e08a00" stroke-width="3" stroke-linejoin="round"/>
 <ellipse cx="42" cy="36" rx="7" ry="4" fill="#fff" opacity=".7"/>
</symbol>
<symbol id="i-adal" viewBox="0 0 100 100">
 <path d="M50 6 L86 18 V48 C86 72 68 88 50 95 C32 88 14 72 14 48 V18Z" fill="url(#gStar)" stroke="#d48200" stroke-width="3"/>
 <path d="M50 74 C30 60 28 44 38 39 C45 36 50 42 50 46 C50 42 55 36 62 39 C72 44 70 60 50 74Z" fill="url(#gHeart)"/>
 <ellipse cx="34" cy="26" rx="8" ry="5" fill="#fff" opacity=".6"/>
</symbol>
<symbol id="i-thumb" viewBox="0 0 100 100">
 <path d="M30 48 L46 16 C50 8 62 10 60 22 L56 40 H82 C90 40 94 48 90 56 L82 84 C80 90 75 92 70 92 H30Z" fill="url(#gSkin)" stroke="#d18b5c" stroke-width="3"/>
 <rect x="10" y="46" width="22" height="48" rx="6" fill="url(#gOrange)"/>
</symbol>
<symbol id="i-orn" viewBox="0 0 100 100">
 <path d="M10 92 C10 50 30 22 62 18 C82 16 92 32 84 46 C78 56 62 54 62 44 C62 36 72 34 74 40" fill="none" stroke="#ffe3a3" stroke-width="7" stroke-linecap="round"/>
 <path d="M10 92 C40 88 56 70 56 60 C56 52 48 48 42 54" fill="none" stroke="#ffe3a3" stroke-width="7" stroke-linecap="round"/>
 <circle cx="10" cy="92" r="6" fill="#ffe3a3"/>
</symbol>`;

document.getElementById('sprite').innerHTML = defs + symbols;
const ic = (id, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 100 100"><use href="#i-${id}"/></svg>`;

/* ---------- фон сахналары ---------- */
const tree = (x, y, s, g, trunk = '#8a5a34') => `<g class="sway" transform="translate(${x} ${y}) scale(${s})">
 <path d="M-9 0 Q-6 -60 -4 -90 H4 Q6 -60 9 0Z" fill="${trunk}"/>
 <path d="M0 -70 L-22 -98 M0 -60 L20 -88" stroke="${trunk}" stroke-width="6" stroke-linecap="round"/>
 <circle cx="-30" cy="-110" r="34" fill="url(#${g})"/><circle cx="28" cy="-112" r="36" fill="url(#${g})"/><circle cx="0" cy="-140" r="40" fill="url(#${g})"/>
 <ellipse cx="-14" cy="-158" rx="14" ry="8" fill="#fff" opacity=".35"/></g>`;
const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
 <rect x="-7" y="-14" width="14" height="20" fill="#7a4e2e"/>
 <path d="M0 -150 L44 -60 H-44Z M0 -120 L54 -20 H-54Z" fill="#2f7a5a"/>
 <path d="M0 -150 L18 -114 Q8 -108 0 -114 Q-8 -108 -18 -114Z M0 -120 L22 -80 Q10 -74 0 -80 Q-10 -74 -22 -80Z M-54 -20 Q-30 -28 0 -22 Q30 -28 54 -20 L48 -30 Q20 -40 -48 -30Z" fill="#fff"/></g>`;
const cloud = (x, y, s, b = '') => `<g class="cloud ${b}"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="60" ry="26" fill="#fff" opacity=".92"/><circle cx="-20" cy="-14" r="26" fill="#fff" opacity=".92"/><circle cx="18" cy="-20" r="32" fill="#fff" opacity=".92"/></g></g>`;
const flowerAt = (x, y, s) => `<use href="#i-flower" x="${x}" y="${y}" width="${46 * s}" height="${46 * s}"/>`;
const sky = (id, a, b, dir = 'v') => `<linearGradient id="${id}" x1="0" y1="0" x2="${dir === 'v' ? 0 : 1}" y2="${dir === 'v' ? 1 : 0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const hills = (c1, c2) => `<path d="M0 600 Q200 540 420 590 T860 580 T1280 560 V720 H0Z" fill="${c1}"/><path d="M0 650 Q260 600 520 650 T1000 640 T1280 630 V720 H0Z" fill="${c2}"/>`;

const SCENES = {
 winter: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>${sky('skW', '#f8f3ff', '#e2d6f8')}</defs>
  <rect width="1280" height="720" fill="url(#skW)"/>
  <circle cx="1130" cy="40" r="70" fill="#fff6dc" opacity=".8"/><circle cx="1130" cy="40" r="44" fill="#fff1c4"/>
  <path d="M0 560 L120 430 L200 500 L300 400 L430 540 Z" fill="#d6c9f2"/><path d="M120 430 L150 465 L130 470 L110 458 L95 458Z M300 400 L335 445 L310 448 L290 438 L270 440Z" fill="#fff"/>
  ${hills('#f3eefc', '#ffffff')}
  ${pine(60, 610, .95)}${pine(180, 640, 1.15)}${pine(1240, 600, .8)}
  <g transform="translate(1250 690)"><circle r="30" cy="-24" fill="url(#gSnowB)"/><circle r="21" cy="-68" fill="url(#gSnowB)"/><path d="M-3 -68 L18 -64 L-3 -60Z" fill="#f6852a"/></g>
 </svg>`,
 spring: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>${sky('skS', '#fff4dc', '#ffd3e4')}</defs>
  <rect width="1280" height="720" fill="url(#skS)"/>
  <g class="sunspin" transform="translate(1110 -40)"><use href="#i-sun" width="170" height="170"/></g>
  ${cloud(160, 40, .8)}${cloud(700, 30, .6, 'b')}
  ${hills('#a9de74', '#82ca5a')}
  ${tree(70, 650, 1.05, 'gPink')}${tree(205, 690, .8, 'gPink')}${tree(1255, 650, .8, 'gGreen')}
  ${R(9, i => flowerAt(10 + i * 27, 660 + (i % 2) * 18, .9))}
 </svg>`,
 summer: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>${sky('skU', '#fff6b8', '#ffcf73')}</defs>
  <rect width="1280" height="720" fill="url(#skU)"/>
  <g class="sunspin" transform="translate(-50 -60)"><use href="#i-sun" width="230" height="230"/></g>
  ${cloud(520, 34, .7)}${cloud(980, 26, .55, 'b')}
  ${hills('#97d65e', '#68bd42')}
  <ellipse cx="160" cy="700" rx="150" ry="26" fill="#5cc8b8" opacity=".8"/>
  ${tree(60, 620, 1.1, 'gGreen')}${tree(215, 650, .85, 'gGreen')}${tree(1250, 640, .8, 'gGreen')}
 </svg>`,
 autumn: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>${sky('skA', '#ffeccc', '#f8b878')}</defs>
  <rect width="1280" height="720" fill="url(#skA)"/>
  <circle cx="1150" cy="40" r="60" fill="#ffd27a"/>
  ${cloud(300, 36, .75)}${cloud(860, 28, .55, 'b')}
  ${hills('#e5a854', '#c9822f')}
  ${tree(70, 640, 1.05, 'gAut')}${tree(205, 675, .82, 'gRed')}${tree(1252, 640, .8, 'gAut')}
  <g transform="translate(150 700)"><ellipse rx="30" ry="22" fill="url(#gOrange)"/><path d="M0 -22 q2 -10 8 -12" stroke="#3f7a2c" stroke-width="4" fill="none"/></g>
 </svg>`,
 all: `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>${sky('skL', '#efe6ff', '#ffe3a8', 'h')}<linearGradient id="grL" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".33" stop-color="#a9de74"/><stop offset=".66" stop-color="#8fd45a"/><stop offset="1" stop-color="#e5a854"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#skL)"/>
  ${cloud(300, 30, .6)}${cloud(900, 34, .7, 'b')}
  <path d="M0 600 Q300 550 640 600 T1280 580 V720 H0Z" fill="url(#grL)"/>
  <g transform="translate(128 650)"><path d="M-12 0 Q-8 -80 -5 -120 H5 Q8 -80 12 0Z" fill="#8a5a34"/>
   <circle cx="-44" cy="-150" r="46" fill="url(#gSnowB)"/><circle cx="40" cy="-154" r="48" fill="url(#gPink)"/><circle cx="-30" cy="-206" r="50" fill="url(#gGreen)"/><circle cx="34" cy="-208" r="46" fill="url(#gAut)"/></g>
 </svg>`
};
const sc = document.getElementById('scenes');
sc.innerHTML = Object.entries(SCENES).map(([k, v]) => `<div class="scene" data-s="${k}">${v}</div>`).join('');

/* ---------- құлап жатқан бөлшектер ---------- */
const enc = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
const PART = {
 winter: [enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="#fff" stroke-width="7" stroke-linecap="round">${R(6, i => `<path transform="rotate(${i * 60} 50 50)" d="M50 50 V10 M50 26 L40 17 M50 26 L60 17"/>`)}</g></svg>`),
          enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.5" fill="#fff"/></svg>`)],
 spring: [enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="9" ry="16" fill="#ff9cc5"/><ellipse cx="17" cy="14" rx="3" ry="6" fill="#fff" opacity=".6"/></svg>`),
          enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="8" ry="14" fill="#ffd0e2"/></svg>`)],
 summer: [enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16Z" fill="#fff6b0"/></svg>`),
          enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><ellipse cx="18" cy="16" rx="14" ry="11" fill="#ff8fb3"/><ellipse cx="42" cy="16" rx="14" ry="11" fill="#ffb347"/><ellipse cx="20" cy="30" rx="9" ry="7" fill="#ff8fb3"/><ellipse cx="40" cy="30" rx="9" ry="7" fill="#ffb347"/><rect x="28" y="8" width="4" height="28" rx="2" fill="#5a3a2a"/></svg>`)],
 autumn: [enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 5 C73 19 88 42 81 64 C76 82 61 90 50 95 C39 90 24 82 19 64 C12 42 27 19 50 5Z" fill="#f6861f"/><path d="M50 14 V95" stroke="#b33d10" stroke-width="4"/></svg>`),
          enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 5 C73 19 88 42 81 64 C76 82 61 90 50 95 C39 90 24 82 19 64 C12 42 27 19 50 5Z" fill="#e0452a"/><path d="M50 14 V95" stroke="#8d2412" stroke-width="4"/></svg>`),
          enc(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 5 C73 19 88 42 81 64 C76 82 61 90 50 95 C39 90 24 82 19 64 C12 42 27 19 50 5Z" fill="#ffc53d"/><path d="M50 14 V95" stroke="#c78400" stroke-width="4"/></svg>`)]
};
PART.all = [PART.winter[0], PART.spring[0], PART.autumn[0], PART.summer[0]];

/* ---------- робот ---------- */
const ROBOT = `<svg viewBox="0 0 240 380" aria-label="Робот Мезгілбек">
 <ellipse id="rshadow" cx="120" cy="372" rx="64" ry="10" fill="#3a2c25" opacity=".3"/>
 <g id="rb">
  <ellipse cx="120" cy="342" rx="28" ry="11" fill="#ffd166" opacity=".55"/>
  <path d="M104 334 Q120 362 136 334Z" fill="#ffb347" opacity=".8"/>
  <g id="armL"><rect x="51" y="196" width="22" height="66" rx="11" fill="url(#gWhite)" stroke="#d6cbe4" stroke-width="2"/><circle cx="62" cy="268" r="15" fill="url(#gOrange)"/></g>
  <g id="armR"><rect x="167" y="196" width="22" height="66" rx="11" fill="url(#gWhite)" stroke="#d6cbe4" stroke-width="2"/><circle cx="178" cy="268" r="15" fill="url(#gOrange)"/></g>
  <path d="M70 190 Q70 168 120 168 Q170 168 170 190 L164 300 Q160 338 120 338 Q80 338 76 300Z" fill="url(#gWhite)" stroke="#d6cbe4" stroke-width="2"/>
  <path d="M75 284 Q120 300 165 284 L164 300 Q120 316 76 300Z" fill="url(#gOrange)"/>
  <circle cx="120" cy="236" r="32" fill="#fffdf7" stroke="#f2b24c" stroke-width="5"/>
  <use id="badge" href="#i-sun" x="95" y="211" width="50" height="50"/>
  <ellipse cx="92" cy="212" rx="9" ry="22" fill="#fff" opacity=".75"/>
  <rect x="106" y="158" width="28" height="16" rx="6" fill="#bfb3d4"/>
  <g id="head">
   <line x1="120" y1="58" x2="120" y2="30" stroke="#9e93b5" stroke-width="5" stroke-linecap="round"/>
   <circle id="ant" cx="120" cy="24" r="11" fill="url(#gStar)"/>
   <rect x="26" y="94" width="22" height="46" rx="10" fill="url(#gOrange)"/><rect x="192" y="94" width="22" height="46" rx="10" fill="url(#gOrange)"/>
   <rect x="40" y="54" width="160" height="116" rx="48" fill="url(#gWhite)" stroke="#d6cbe4" stroke-width="2"/>
   <rect x="56" y="70" width="128" height="84" rx="34" fill="url(#gScreen)"/>
   <path d="M70 84 Q76 76 96 76 H128" stroke="#fff" stroke-opacity=".22" stroke-width="5" fill="none" stroke-linecap="round"/>
   <g id="eyes"><ellipse cx="96" cy="105" rx="11" ry="14" fill="#6ef2c9"/><ellipse cx="144" cy="105" rx="11" ry="14" fill="#6ef2c9"/><circle cx="99" cy="100" r="4" fill="#fff"/><circle cx="147" cy="100" r="4" fill="#fff"/></g>
   <ellipse cx="76" cy="128" rx="9" ry="5" fill="#ff8fb3" opacity=".75"/><ellipse cx="164" cy="128" rx="9" ry="5" fill="#ff8fb3" opacity=".75"/>
   <ellipse id="mouth" cx="120" cy="137" rx="16" ry="10" fill="#6ef2c9"/>
   <ellipse cx="72" cy="70" rx="16" ry="7" fill="#fff" opacity=".85" transform="rotate(-25 72 70)"/>
  </g>
 </g>
</svg>`;

/* ---------- кейіпкерлер ---------- */
function person(o) {
  const {x = 0, y = 0, s = 1, body = '#e8553e', hair = '#4a2c1a', girl = false} = o;
  const eyes = `<ellipse cx="-13" cy="22" rx="5" ry="7" fill="#3a2418"/><ellipse cx="13" cy="22" rx="5" ry="7" fill="#3a2418"/><circle cx="-11" cy="19" r="2.2" fill="#fff"/><circle cx="15" cy="19" r="2.2" fill="#fff"/>`;
  const face = `${eyes}<circle cx="-22" cy="33" r="6" fill="#ff8a7a" opacity=".45"/><circle cx="22" cy="33" r="6" fill="#ff8a7a" opacity=".45"/><path d="M-9 36 Q0 45 9 36" stroke="#8a3b2a" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  let hairS = girl
    ? `<path d="M-38 22 Q-40 -20 0 -20 Q40 -20 38 22 Q30 -4 0 -6 Q-30 -4 -38 22Z" fill="${hair}"/><path d="M-36 20 Q-48 60 -36 86" stroke="${hair}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M36 20 Q48 60 36 86" stroke="${hair}" stroke-width="11" fill="none" stroke-linecap="round"/>`
    : `<path d="M-37 18 Q-38 -20 0 -20 Q38 -20 37 18 Q26 0 4 4 Q-20 -2 -37 18Z" fill="${hair}"/>`;
  let hat = '';
  if (o.hat === 'tymaq') hat = `<path d="M-42 6 Q-40 -38 0 -40 Q40 -38 42 6 Q20 -6 0 -6 Q-20 -6 -42 6Z" fill="url(#gSnowB)"/><path d="M-42 4 Q-48 30 -38 44 L-30 10Z M42 4 Q48 30 38 44 L30 10Z" fill="#efe9fb"/><use href="#i-snow" x="-12" y="-34" width="24" height="24"/>`;
  if (o.hat === 'taqia') hat = `<path d="M-30 -6 Q-28 -38 0 -40 Q28 -38 30 -6Z" fill="${o.hc || '#e0447a'}"/><path d="M-26 -14 Q0 -24 26 -14" stroke="#ffd23f" stroke-width="3" fill="none"/>${o.uki ? `<path d="M0 -40 Q-10 -70 4 -82 Q6 -62 12 -72 Q14 -52 0 -40Z" fill="#fff" stroke="#e9e0f6" stroke-width="2"/>` : ''}${o.fl ? `<use href="#i-flower" x="10" y="-52" width="30" height="30"/>` : ''}`;
  if (o.hat === 'qalpaq') hat = `<path d="M-30 -4 L-22 -56 Q0 -66 22 -56 L30 -4Z" fill="#fffdf7" stroke="#e2d6c4" stroke-width="2"/><path d="M-36 0 L-30 -16 L-4 -10 L-6 2Z M36 0 L30 -16 L4 -10 L6 2Z" fill="#2b2b2b"/><path d="M-20 -44 Q0 -50 20 -44" stroke="#c9a24a" stroke-width="3" fill="none"/>`;
  const beard = o.beard ? `<path d="M-30 30 Q-34 78 0 96 Q34 78 30 30 Q18 44 0 42 Q-18 44 -30 30Z" fill="#ffffff" stroke="#e6e1ea" stroke-width="2"/><path d="M-14 38 Q0 32 14 38" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>` : '';
  const bodyS = girl
    ? `<path d="M-42 128 Q-30 62 0 58 Q30 62 42 128Z" fill="${body}"/><path d="M-36 112 Q0 122 36 112" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>`
    : `<path d="M-34 128 Q-32 62 0 58 Q32 62 34 128Z" fill="${body}"/><path d="M-8 60 L0 84 L8 60" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${o.staff ? `<path d="M48 -10 V130" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/>` : ''}${bodyS}
   ${o.trim ? `<path d="M-34 128 Q-32 62 0 58 M34 128 Q32 62 0 58" stroke="${o.trim}" stroke-width="6" fill="none"/>` : ''}
   ${girl ? '' : ''}<circle cx="0" cy="20" r="38" fill="url(#gSkin)"/>${hairS}${face}${beard}${hat}
   <ellipse cx="-16" cy="0" rx="9" ry="5" fill="#fff" opacity=".35"/></g>`;
}

const KIDHEADS = ['#4a2c1a', '#d99a3a', '#2b1a12', '#8a4b26', '#f0c25a', '#5a3220'];
function kidsRing() {
  const n = 8, cx = 220, cy = 150, rx = 175, ry = 105;
  let arms = '', heads = '';
  const pts = Array.from({length: n}, (_, i) => { const a = Math.PI * 2 * i / n - Math.PI / 2; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  pts.forEach((p, i) => { const q = pts[(i + 1) % n]; arms += `<path d="M${p[0]} ${p[1] + 30} Q${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 + 50} ${q[0]} ${q[1] + 30}" stroke="#f2b07e" stroke-width="7" fill="none" stroke-linecap="round"/>`; });
  pts.forEach((p, i) => { heads += person({x: p[0], y: p[1] - 10, s: .42, girl: i % 2 === 1, hair: KIDHEADS[i % 6], body: ['#e8553e', '#7f52e0', '#2a9d5c', '#ee8420'][i % 4]}); });
  return `<svg viewBox="0 0 440 320" style="width:100%;height:250px"><use href="#i-sun" x="170" y="100" width="100" height="100"/>${arms}${heads}</svg>`;
}

function jylAta() {
  return `<svg viewBox="0 0 440 400" style="width:100%;height:380px">
   <ellipse cx="220" cy="376" rx="200" ry="18" fill="#000" opacity=".08"/>
   ${person({x: 220, y: 170, s: 1.2, body: '#2f7a5a', trim: '#f5b82e', beard: true, hat: 'qalpaq', hair: '#f4f4f4', staff: true})}
   ${person({x: 70, y: 250, s: .72, body: '#efe9fb', hat: 'tymaq', hair: '#3a2418'})}
   ${person({x: 370, y: 250, s: .72, body: '#ee8420', hat: 'taqia', hc: '#b5651d', hair: '#4a2c1a'})}
   ${person({x: 135, y: 290, s: .62, girl: true, body: '#ff9cc5', hat: 'taqia', hc: '#e0447a', uki: true, hair: '#2b1a12'})}
   ${person({x: 305, y: 290, s: .62, girl: true, body: '#ffd23f', hat: 'taqia', hc: '#f39c00', fl: true, hair: '#6b3a1e'})}
   <g font-family="Nunito" font-weight="900" font-size="19" text-anchor="middle">
    <g><rect x="28" y="352" width="84" height="28" rx="14" fill="#fff"/><text x="70" y="372" fill="#7f52e0">Қыс</text></g>
    <g><rect x="328" y="352" width="84" height="28" rx="14" fill="#fff"/><text x="370" y="372" fill="#d65f10">Күз</text></g>
    <g><rect x="90" y="332" width="90" height="28" rx="14" fill="#fff" transform="translate(0 46)"/><text x="135" y="398" fill="#e0447a">Көктем</text></g>
    <g><rect x="262" y="378" width="86" height="28" rx="14" fill="#fff"/><text x="305" y="398" fill="#c78400">Жаз</text></g>
    <g><rect x="160" y="12" width="120" height="30" rx="15" fill="#fff"/><text x="220" y="34" fill="#2f7a5a">Жыл ата</text></g>
   </g></svg>`;
}

function nightScene() {
  return `<svg viewBox="0 0 440 220" style="width:100%;height:200px;border-radius:18px;display:block">
   <defs><linearGradient id="nsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2f6b"/><stop offset="1" stop-color="#7a5fb0"/></linearGradient></defs>
   <rect width="440" height="220" rx="18" fill="url(#nsk)"/>
   ${R(14, i => `<circle class="twinkle" style="animation-delay:-${(i * .37).toFixed(2)}s" cx="${20 + (i * 71) % 400}" cy="${16 + (i * 37) % 100}" r="${1.5 + (i % 3)}" fill="#fff6c4"/>`)}
   <circle cx="360" cy="56" r="30" fill="#fff3c4"/><circle cx="374" cy="46" r="27" fill="url(#nsk)"/>
   <path d="M0 170 Q120 140 240 165 T440 155 V220 H0Z" fill="#f4effc"/>
   <g transform="translate(90 120)"><rect x="0" y="20" width="80" height="58" fill="#c9634a"/><path d="M-10 24 L40 -14 L90 24Z" fill="#fff"/><rect x="26" y="38" width="26" height="22" fill="#ffd56b"/></g>
   ${pine(300, 196, .5)}${pine(400, 200, .42)}
  </svg>`;
}

function parkScene() {
  return `<svg viewBox="0 0 440 330" style="width:100%;height:330px;border-radius:20px;display:block">
   <defs><linearGradient id="psk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1d9"/><stop offset="1" stop-color="#ffd3e4"/></linearGradient></defs>
   <rect width="440" height="330" rx="20" fill="url(#psk)"/>
   <use href="#i-sun" x="340" y="14" width="80" height="80"/>
   <path d="M0 220 Q140 190 260 215 T440 205 V330 H0Z" fill="#a9de74"/><path d="M0 270 Q160 245 300 270 T440 262 V330 H0Z" fill="#82ca5a"/>
   ${tree(70, 230, .9, 'gPink')}
   <g transform="translate(300 180)"><rect x="-56" y="20" width="112" height="12" rx="4" fill="#b5713d"/><rect x="-50" y="32" width="8" height="26" fill="#8a5a34"/><rect x="42" y="32" width="8" height="26" fill="#8a5a34"/></g>
   ${R(7, i => `<use href="#i-flower" x="${130 + i * 40}" y="${250 + (i % 2) * 22}" width="44" height="44"/>`)}
   ${person({x: 215, y: 170, s: .62, body: '#2a9d5c', hair: '#4a2c1a'})}
   <g transform="translate(250 230) rotate(-25)"><use href="#i-flower" x="-16" y="-16" width="34" height="34"/></g>
  </svg>`;
}

function avatar(girl) {
  return `<svg viewBox="-50 -50 100 100">${person({x: 0, y: -12, s: .95, girl, body: girl ? '#ff9cc5' : '#2a9d5c', hair: girl ? '#2b1a12' : '#6b3a1e'})}</svg>`;
}

function reflTree() {
  return `<svg id="tree" viewBox="0 0 470 500">
   <ellipse cx="235" cy="482" rx="170" ry="14" fill="#000" opacity=".1"/>
   <path d="M210 485 Q216 380 205 320 L265 320 Q254 380 260 485Z" fill="#8a5a34"/>
   <path d="M230 360 Q190 330 160 300 M240 350 Q290 320 320 290" stroke="#8a5a34" stroke-width="14" stroke-linecap="round" fill="none"/>
   <circle cx="130" cy="230" r="95" fill="url(#gGreen)"/><circle cx="340" cy="230" r="95" fill="url(#gGreen)"/><circle cx="235" cy="150" r="125" fill="url(#gGreen)"/><circle cx="235" cy="270" r="90" fill="url(#gGreen)"/>
   <ellipse cx="190" cy="70" rx="40" ry="18" fill="#fff" opacity=".25"/>
   <g id="tslots"></g>
  </svg>`;
}

const SEAL = `<svg class="seal" viewBox="0 0 200 200">
  <circle cx="100" cy="100" r="96" fill="#fff1cf"/>
  <path d="M100 100 L100 4 A96 96 0 0 1 196 100Z" fill="#fff3a6"/><path d="M100 100 L196 100 A96 96 0 0 1 100 196Z" fill="#ffd7a8"/>
  <path d="M100 100 L100 196 A96 96 0 0 1 4 100Z" fill="#f1ebfc"/><path d="M100 100 L4 100 A96 96 0 0 1 100 4Z" fill="#ffe0ec"/>
  <use href="#i-flower" x="34" y="30" width="56" height="56"/><use href="#i-sun" x="110" y="30" width="58" height="58"/>
  <use href="#i-snow" x="34" y="110" width="56" height="56"/><use href="#i-leaf" x="112" y="110" width="56" height="56"/>
  <circle cx="100" cy="100" r="96" fill="none" stroke="#f5b82e" stroke-width="6"/>
 </svg>`;

window.ART = {ic, ROBOT, PART, person, kidsRing, jylAta, nightScene, parkScene, avatar, reflTree, SEAL, R};
}
