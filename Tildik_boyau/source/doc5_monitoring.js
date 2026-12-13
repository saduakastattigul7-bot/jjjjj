// 05. Мониторинг парағы: тиімділікті дәлелдейтін деректерді жинауға арналған кестелер
const path = require("path");
const L = require("./docs_lib");
const { P, C, BR, Gap, T, makeDoc, save, AlignmentType } = L;
const K = require("./content");
const OUT = path.join(__dirname, "..", "05_Monitoring_paragy.docx");
const W = L.LAND_W;

const head = [
  C("«ТІЛДІК БОЯУ» ӘДІСІНІҢ МОНИТОРИНГ ПАРАҒЫ", { size: 30, bold: true, after: 0 }),
  C(`Қазақ тілі · 5-сынып «___» · ${K.AUTHOR.name} · 20___–20___ оқу жылы`, { size: 24, after: 60 }),
];

const N = 25;
const sceneCols = K.SCENES.map((s) => ({ t: s.n, align: AlignmentType.CENTER }));
const t1 = T([
  [{ t: "№" }, { t: "Оқушының аты-жөні" }, ...sceneCols, { t: "Орташа" }, { t: "Қиналған санат" }],
  ...Array.from({ length: N }, (_, i) => [{ t: String(i + 1), align: AlignmentType.CENTER }, "", ...K.SCENES.map(() => ""), "", ""]),
  [{ t: "Сынып бойынша орташа", span: 2, bold: true }, ...K.SCENES.map(() => ""), "", ""],
], [500, 3270, ...K.SCENES.map(() => 820), 1000, 1600], { size: 18, pad: 18 });
const legend = P("Әр бекіту сабағынан кейін оқушының ұпайы (0–6) жазылады. **Сабақтар:** " + K.SCENES.map((s) => `${s.n} — ${s.topic.toLowerCase()}`).join("; ") + ".", { size: 18, noIndent: true, after: 80 });

const t2 = [
  BR(),
  C("Санаттар бойынша қате талдауы", { size: 26, bold: true, after: 80 }),
  T([
    ["№", "Тақырып", "А санатындағы қате", "Ә санатындағы қате", "Б санатындағы қате", "Ең көп қате кеткен сөз", "Кері байланыс: 2 жаңа мысал"],
    ...K.SCENES.map((s) => [
      { t: s.n, align: AlignmentType.CENTER },
      { t: [s.topic, `А — ${s.cats[0]}; Ә — ${s.cats[1]}; Б — ${s.cats[2]}`], size: 16 },
      "", "", "", "", "",
    ]),
  ], [500, 3870, 1600, 1600, 1600, 2200, 3200], { size: 18 }),
];

const t3 = [
  BR(),
  C("Тиімділік көрсеткіштері", { size: 26, bold: true, after: 80 }),
  T([
    ["Көрсеткіш", "Қалай өлшенеді", "Сынып бойынша нәтиже"],
    [{ t: "Белсенділік", bold: true }, "Бекіту тапсырмасын соңына дейін орындаған оқушылар саны", ""],
    [{ t: "Дұрыс жауап саны", bold: true }, "Сынып бойынша орташа ұпай (6-дан) және 6/6 нәтиже көрсеткен оқушылар саны", ""],
    [{ t: "Орындау нәтижесі", bold: true }, "Жауабын қазақша дәлелдеп түсіндіре алған оқушылар саны", ""],
  ], [3000, 7570, 4000], { size: 20 }),
  Gap(8),
  P("**Ескерту.** Кесте әр бекіту сабағынан кейін толтырылады. Ол мұғалімге келесі сабақта қай ережеге қайта оралу керегін көрсетеді.", { size: 22, noIndent: true }),
];

save(makeDoc([{ landscape: true, children: [...head, legend, t1, ...t2, ...t3] }], { title: "Мониторинг парағы" }), OUT);
