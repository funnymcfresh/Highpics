// Hilfsblatt A4 quer: die acht Schritte des Videos als Screenshots mit Notizlinien
const fs = require('fs'), path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  AlignmentType, HeightRule, VerticalAlign, Footer, Header, TabStopType, ImageRun, PageOrientation,
} = require('docx');

const FONT = 'Arial', RED = 'B23A3A', INK = '3B2A1E', SOFT = 'F6EEE2', LINE = 'A89A8A', GREY = '7A6E64';
const PW = 16838, PH = 11906, ML = 680;           // A4 quer, 1,2 cm Rand
const TW = PW - 2 * ML, COLS = 4, CW = Math.floor(TW / COLS);
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const r = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [r(children)], spacing: { after: 0 }, ...o });

const NOTITLE = process.argv[2] === 'ohne';
const STEPS = [
  'Backofen vorheizen', 'Butter und Zucker cremig rühren', 'Ei unterrühren', 'Trockene Zutaten kurz einrühren',
  'Schokotropfen unterheben', 'Teig portionieren', 'Cookies backen', 'Abkühlen lassen',
];
const IMG_W = 236, IMG_H = Math.round(IMG_W * 9 / 16); // Pixel bei 96 dpi ≈ 6,2 × 3,5 cm

function stepCell(i) {
  const IW = CW - 220;
  const lines = new Table({ width: { size: IW, type: WidthType.DXA }, columnWidths: [IW],
    rows: [0, 1, 2].map(() => new TableRow({ height: { value: 440, rule: HeightRule.EXACT },
      children: [new TableCell({ width: { size: IW, type: WidthType.DXA }, borders: { top: none, left: none, right: none, bottom: thin }, children: [p('')] })] })) });
  return new TableCell({
    width: { size: CW, type: WidthType.DXA },
    borders: { top: { style: BorderStyle.SINGLE, size: 12, color: RED }, bottom: thin, left: thin, right: thin },
    margins: { top: 60, bottom: 80, left: 110, right: 110 },
    children: [
      p([r(`Schritt ${i + 1}`, { bold: true, color: RED, size: 19 })]),
      NOTITLE ? p([r('Überschrift:', { size: 17, color: GREY, italics: true })], { border: { bottom: thin }, spacing: { before: 60, after: 80, line: 330, lineRule: 'exact' } })
              : p([r(STEPS[i], { bold: true, size: 21 })], { spacing: { after: 60 } }),
      p([new ImageRun({ type: 'jpg', data: fs.readFileSync(path.join(__dirname, 'bilder', `schritt${i + 1}.jpg`)), transformation: { width: IMG_W, height: IMG_H } })],
        { alignment: AlignmentType.CENTER, spacing: { after: 40 } }),
      p([r('Stichpunkte:', { size: 17, color: GREY, italics: true })]),
      lines,
    ],
  });
}
const grid = new Table({
  width: { size: CW * COLS, type: WidthType.DXA }, columnWidths: Array(COLS).fill(CW),
  rows: [0, 1].map(row => new TableRow({ cantSplit: true, children: Array.from({ length: COLS }, (_, c) => stepCell(row * COLS + c)) })),
});

const head = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [TW - 5200, 5200],
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: TW - 5200, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none },
      children: [p([r('Weihnachtscookies – die Schritte im Video', { bold: true, size: 34, color: INK })], { spacing: { after: 40 } }),
        p([r('Schau dir die Bilder an und notiere zu jedem Schritt Stichpunkte: ', { size: 20 }),
          r('Was wird gemacht? Womit? Wie lange / wie viel? Worauf musst du achten?', { size: 20, bold: true }), ...(NOTITLE ? [r(' Gib jedem Schritt eine passende Überschrift.', { size: 20 })] : [])])] }),
    new TableCell({ width: { size: 5200, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: { top: none, bottom: none, left: none, right: none }, shading: { type: ShadingType.CLEAR, color: 'auto', fill: SOFT },
      margins: { top: 80, bottom: 80, left: 140, right: 140 },
      children: [p([r('Name: ______________________________', { size: 20 })], { spacing: { after: 120 } }),
        p([r('Datum: ______________', { size: 20 })])] }),
  ] })],
});

const doc = new Document({
  creator: 'J. Höfle', title: 'Weihnachtscookies – Schritte im Video',
  styles: { default: { document: { run: { font: FONT, size: 20, color: INK } } } },
  sections: [{
    properties: { page: { size: { width: PH, height: PW, orientation: PageOrientation.LANDSCAPE }, margin: { top: 760, bottom: 640, left: ML, right: ML, header: 360, footer: 300 } } },
    headers: { default: new Header({ children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: TW }], border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RED, space: 4 } },
      children: [r('Deutsch 6 · Vorgangsbeschreibung', { size: 17, color: GREY }), r('\tHilfsblatt zum Video', { size: 17, color: GREY })] })] }) },
    footers: { default: new Footer({ children: [p([r('© J. Höfle - Mittelschule Dietmannsried', { size: 16, color: GREY })])] }) },
    children: [head, p('', { spacing: { after: 100 } }), grid],
  }],
});
const out = path.join(__dirname, NOTITLE ? 'Hilfsblatt_Weihnachtscookies_Schritte_ohne_Titel.docx' : 'Hilfsblatt_Weihnachtscookies_Schritte.docx');
Packer.toBuffer(doc).then(b => { fs.writeFileSync(out, b); console.log(out); });
