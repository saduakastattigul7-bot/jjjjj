// HTML презентацияны бір файлға жинау: қаріптер мен суреттер base64 түрінде ішіне салынады,
// сондықтан презентация интернетсіз де толық жұмыс істейді.
// Іске қосу: node build_html.js
const fs = require("fs");
const path = require("path");
const C = require("./content");

const A = (f) => path.join(__dirname, "assets", f);
const uri = (f) => {
  const ext = path.extname(f).slice(1);
  const mime = { png: "image/png", webp: "image/webp", jpg: "image/jpeg", woff2: "font/woff2" }[ext];
  return `data:${mime};base64,${fs.readFileSync(A(f)).toString("base64")}`;
};

const RANGES = {
  latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  cyrillic: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
  "cyrillic-ext": "U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F",
};
const FACES = [["Montserrat", "montserrat", [700, 800]], ["Nunito", "nunito", [400, 600, 700, 800]]];
let fonts = "";
for (const [fam, id, weights] of FACES)
  for (const w of weights)
    for (const sub of Object.keys(RANGES))
      fonts += `@font-face{font-family:'${fam}';font-style:normal;font-display:swap;font-weight:${w};src:url(${uri(`fonts/${id}-${sub}-${w}-normal.woff2`)}) format('woff2');unicode-range:${RANGES[sub]}}\n`;

const th = {};
for (const s of C.SCENES) th[s.n] = uri(`th${s.n}.webp`);
const DATA = {
  content: { SCENES: C.SCENES, SPEECH: C.SPEECH, AUTHOR: C.AUTHOR, TITLE: C.TITLE },
  img: {
    scene: uri("scene01.webp"),
    masks: Object.fromEntries([1, 2, 3, 4, 5, 6].map((k) => [k, uri(`mask${k}.png`)])),
    poster: uri("poster.webp"),
    card: uri("card01.webp"),
    th,
  },
};

let html = fs.readFileSync(path.join(__dirname, "template.html"), "utf8");
html = html.replace("/*__FONTS__*/", fonts).replace("/*__DATA__*/null", JSON.stringify(DATA));
const out = path.join(__dirname, "..", "Tildik_boyau_prezentatsiya.html");
fs.writeFileSync(out, html);
console.log("written", out, (html.length / 1024 / 1024).toFixed(2), "MB");
