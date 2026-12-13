// Word құжаттарына ортақ көмекші функциялар (docx-js).
const fs = require("fs");
const path = require("path");
const D = require("docx");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType,
  BorderStyle, ShadingType, ImageRun, PageBreak, Footer, PageNumber, LevelFormat, HeadingLevel,
  VerticalAlign, PageOrientation,
} = D;

const FONT = "Times New Roman";
const SZ = 28; // 14 pt
// Жиектер: сол 3 см, оң 1,5 см, жоғарғы/төменгі 2 см
const MARGIN = { top: 1134, bottom: 1134, left: 1701, right: 851 };
const A4 = { width: 11906, height: 16838 };
const CONTENT_W = A4.width - MARGIN.left - MARGIN.right; // 9354
const LAND_W = A4.height - 1134 - 1134; // альбомдық бет

const PLACEHOLDER = /_|көрсет|Аты|Облыс|Білім беру|Біліктілік|Қала|бағыт|Телефон|Электрон|санаты|ереже|Күні|Қолы/;
// Мәтінді run-дарға бөлу: **қалың**, _курсив_, [толтыру] — сары белгімен
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\[[^\]]*\]|__[^_]+__)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), ...base, bold: true }));
    else if (t.startsWith("__")) out.push(new TextRun({ text: t.slice(2, -2), ...base, italics: true }));
    // [..] — толтырылатын орын болса ғана сары белгі; тапсырмадағы [сөз] пен сілтеме [1] қалыпты мәтін
    else if (PLACEHOLDER.test(t)) out.push(new TextRun({ text: t, ...base, highlight: "yellow" }));
    else if (/^\[[А-ЯӘҒҚҢӨҰҮҺІа-яәғқңөұүһі ,.!?–-]{12,}\]$/.test(t) && /\s/.test(t)) out.push(new TextRun({ text: t, ...base, italics: true }));
    else out.push(new TextRun({ text: t, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}

const P = (text, o = {}) => new Paragraph({
  alignment: o.align ?? AlignmentType.JUSTIFIED,
  indent: o.noIndent || o.align === AlignmentType.CENTER ? undefined : { firstLine: o.indent ?? 709 },
  spacing: { after: o.after ?? 60, before: o.before ?? 0, line: o.line ?? 276 },
  keepNext: o.keepNext,
  children: runs(text, { size: o.size ?? SZ, bold: o.bold, italics: o.italics, color: o.color }),
});
const C = (text, o = {}) => P(text, { ...o, align: AlignmentType.CENTER });
const H1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const H2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
const H3 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun(text)] });
const BR = () => new Paragraph({ children: [new PageBreak()] });
const Gap = (pt = 6) => new Paragraph({ spacing: { after: 0, before: 0, line: pt * 20 }, children: [] });
const LI = (text, ref = "bul", level = 0, o = {}) => new Paragraph({
  numbering: { reference: ref, level }, alignment: AlignmentType.JUSTIFIED,
  spacing: { after: 40, line: 276 }, keepNext: o.keepNext,
  children: runs(text, { size: o.size ?? SZ }),
});

const border = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const borders = { top: border, bottom: border, left: border, right: border };
// Кесте: rows — жолдар массиві (әр ұяшық: жол не {t, fill, bold, align, span})
function T(rows, widths, o = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: total, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0 && o.header !== false,
      cantSplit: true,
      children: r.map((cell, idx) => {
        const c = typeof cell === "object" && !Array.isArray(cell) ? cell : { t: cell };
        const ci = r.slice(0, idx).reduce((n, x) => n + ((x && x.span) || 1), 0);
        const isHead = ri === 0 && o.header !== false;
        const w = c.span ? widths.slice(ci, ci + c.span).reduce((a, b) => a + b, 0) : widths[ci];
        const lines = Array.isArray(c.t) ? c.t : String(c.t ?? "").split("\n");
        return new TableCell({
          width: { size: w, type: WidthType.DXA },
          columnSpan: c.span,
          borders,
          verticalAlign: VerticalAlign.CENTER,
          shading: (c.fill || (isHead ? (o.headFill ?? "D9E7E6") : undefined))
            ? { fill: c.fill || (o.headFill ?? "D9E7E6"), type: ShadingType.CLEAR, color: "auto" } : undefined,
          margins: { top: o.pad ?? 50, bottom: o.pad ?? 50, left: 90, right: 90 },
          children: lines.map((ln) => new Paragraph({
            alignment: c.align ?? (isHead ? AlignmentType.CENTER : AlignmentType.LEFT),
            spacing: { after: 0, line: 252 },
            run: { size: c.size ?? o.size ?? 24 },
            children: runs(ln, { size: c.size ?? o.size ?? 24, bold: c.bold ?? isHead }),
          })),
        });
      }),
    })),
  });
}

function IMG(file, widthPx, heightPx, o = {}) {
  const ext = path.extname(file).slice(1).replace("jpeg", "jpg");
  return new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 60, before: o.before ?? 60 }, keepNext: o.keepNext,
    children: [new ImageRun({ type: ext, data: fs.readFileSync(file), transformation: { width: widthPx, height: heightPx },
      altText: { title: o.alt || "Сурет", description: o.alt || "Сурет", name: o.alt || "Сурет" } })],
  });
}
const Caption = (t) => P(t, { align: AlignmentType.CENTER, italics: true, size: 24, after: 160 });

function makeDoc(sections, o = {}) {
  return new Document({
    creator: "Тілдік бояу",
    title: o.title || "Тілдік бояу",
    styles: {
      default: { document: { run: { font: FONT, size: SZ } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: 30, bold: true, allCaps: false, color: "000000" },
          paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, keepLines: true, alignment: AlignmentType.CENTER, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: 28, bold: true, color: "000000" },
          paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, keepLines: true, indent: { firstLine: 709 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { font: FONT, size: 28, bold: true, italics: true, color: "000000" },
          paragraph: { spacing: { before: 120, after: 60 }, keepNext: true, keepLines: true, indent: { firstLine: 709 }, outlineLevel: 2 } },
      ],
    },
    numbering: {
      config: [
        { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 1066, hanging: 357 } } } }] },
        ...["n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8"].map((r) => ({ reference: r, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.",
          alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1066, hanging: 357 } } } }] })),
      ],
    },
    sections: sections.map((s) => ({
      properties: {
        page: s.landscape
          ? { size: { width: A4.width, height: A4.height, orientation: PageOrientation.LANDSCAPE }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } }
          : { size: A4, margin: MARGIN },
        titlePage: s.titlePage,
      },
      footers: s.noFooter ? undefined : {
        default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 24 })] })] }),
        first: s.titlePage ? new Footer({ children: [new Paragraph({ children: [] })] }) : undefined,
      },
      children: s.children,
    })),
  });
}

async function save(doc, file) {
  const buf = await Packer.toBuffer(doc);
  fs.writeFileSync(file, buf);
  console.log("written", file);
}

module.exports = { D, P, C, H1, H2, H3, BR, Gap, LI, T, IMG, Caption, makeDoc, save, runs, CONTENT_W, LAND_W, AlignmentType };
