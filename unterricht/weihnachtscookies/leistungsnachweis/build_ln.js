const fs = require('fs'), path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, HeightRule, LevelFormat, PageBreak, Header, Footer, PageNumber,
  VerticalAlign, TabStopType,
} = require('docx');

const OUT = process.argv[2] || '.';
const FONT = 'Arial';
const RED = 'B23A3A', INK = '3B2A1E', SOFT = 'F6EEE2', LINE = 'A89A8A', GREY = '7A6E64';
const PAGE_W = 11906, MARGIN = 1134; // A4, 2 cm Rand
const TW = PAGE_W - 2 * MARGIN;      // 9638 DXA nutzbare Breite

const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const box = { top: thin, bottom: thin, left: thin, right: thin };
const noBorders = { top: none, bottom: none, left: none, right: none };

const r = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [r(children)], spacing: { after: 100 }, ...o });
const h1 = t => new Paragraph({ heading: 'Heading1', children: [r(t)] });
const h1b = t => new Paragraph({ heading: 'Heading1', pageBreakBefore: true, children: [r(t)] });
const h2 = t => new Paragraph({ heading: 'Heading2', children: [r(t)] });
const bullet = (children, ref = 'bul') => new Paragraph({ numbering: { reference: ref, level: 0 }, children: Array.isArray(children) ? children : [r(children)], spacing: { after: 60 } });
const pb = () => new Paragraph({ children: [new PageBreak()] });

function cell(children, width, o = {}) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA }, borders: o.borders || box,
    shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fill } : undefined,
    margins: o.tight ? { top: 30, bottom: 30, left: 120, right: 120 } : { top: 80, bottom: 80, left: 120, right: 120 }, verticalAlign: o.va || VerticalAlign.TOP,
    columnSpan: o.span,
    children: (Array.isArray(children) ? children : [children]).map(c => typeof c === 'string' ? p([r(c, o.run || {})], { spacing: { after: 0 } }) : c),
  });
}
function table(widths, rows) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows });
}
// Kasten mit Überschrift
function infoBox(title, children, fill = SOFT) {
  return table([TW], [new TableRow({ children: [cell([
    p([r(title, { bold: true, color: RED, size: 24 })], { spacing: { after: 80 } }), ...children,
  ], TW, { fill, borders: { top: { style: BorderStyle.SINGLE, size: 12, color: RED }, bottom: none, left: none, right: none } })] })]);
}
// Schreiblinien als Tabelle (nur untere Rahmenlinie je Zeile)
function lines(n, height = 510, prefill = []) {
  return table([TW], Array.from({ length: n }, (_, i) => new TableRow({
    height: { value: height, rule: HeightRule.EXACT },
    children: [cell(prefill[i] ? [p([r(prefill[i], { color: GREY, italics: true })], { spacing: { after: 0 } })] : [p('', { spacing: { after: 0 } })], TW,
      { borders: { top: none, left: none, right: none, bottom: thin }, va: VerticalAlign.BOTTOM })],
  })));
}
const spacer = (after = 160) => new Paragraph({ children: [], spacing: { after } });
const WHITE = { bold: true, color: 'FFFFFF' };
const hc = (t, w, al) => cell([p([r(t, WHITE)], { alignment: al || AlignmentType.LEFT, spacing: { after: 0 } })], w, { fill: RED, va: VerticalAlign.CENTER });
const np = (children, ref = 'num', after = 80) => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after }, children: Array.isArray(children) ? children : [r(children)] });

// Teil-Überschrift im Stil "Teil A  Titel ............ 8 P."
function teil(letter, title, pts, pageBreak = false) {
  return new Paragraph({
    heading: 'Heading1', pageBreakBefore: pageBreak, keepNext: true,
    tabStops: [{ type: TabStopType.RIGHT, position: TW }],
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'E0CDB0', space: 4 } },
    children: [r(`Teil ${letter}  `), r(title, { color: INK }), r(`\t${pts} P.`, { size: 24, color: GREY })],
  });
}
function task(nr, children, pts) {
  return new Paragraph({
    keepNext: true, spacing: { before: 120, after: 100 }, tabStops: [{ type: TabStopType.RIGHT, position: TW }],
    children: [r(nr + '  ', { bold: true, color: RED }), ...(Array.isArray(children) ? children : [r(children, { bold: true })]), r(`\t___ / ${pts}`, { color: GREY, size: 20 })],
  });
}
function wordBox(title, items) {
  return table([TW], [new TableRow({ children: [cell([
    p([r(title, { bold: true, color: RED, size: 20 })], { spacing: { after: 40 } }),
    p([r(items.join('   ·   '))], { alignment: AlignmentType.CENTER, spacing: { after: 0 } }),
  ], TW, { fill: SOFT, borders: { top: thin, bottom: thin, left: thin, right: thin } })] })]);
}
const cb = '☐';

function docBase(children, title, headRight, headLeft = 'Deutsch 6 · Leistungsnachweis Vorgangsbeschreibung') {
  return new Document({
    creator: 'J. Höfle', title,
    styles: {
      default: { document: { run: { font: FONT, size: 23, color: INK } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 30, bold: true, color: RED }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 26, bold: true, color: INK }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
        { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 40, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 60 } } },
      ],
    },
    numbering: { config: [
      { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
      { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 340 } } } }] },
      { reference: 'num2', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 340 } } } }] },
    ] },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 1000, bottom: 900, left: MARGIN, right: MARGIN } } },
      headers: { default: new Header({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TW }],
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RED, space: 4 } },
        children: [r(headLeft, { size: 18, color: GREY }), r('\t' + headRight, { size: 18, color: headRight === 'LÖSUNG' ? BLUE : GREY, bold: headRight === 'LÖSUNG' })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TW }],
        children: [r('© J. Höfle - Mittelschule Dietmannsried', { size: 16, color: GREY }), r('\tSeite ', { size: 18, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: GREY })] })] }) },
      children,
    }],
  });
}

// ---------------- Inhalte ----------------
const PARTS = [
  ['A', 'Merkmale einer Vorgangsbeschreibung', 8],
  ['B', 'Notizen zum Video: Zutaten, Arbeitsmittel, Angaben', 8],
  ['C', 'Reihenfolge der Arbeitsschritte', 8],
  ['D', 'Influencer-Sprache sachlich umformulieren', 8],
  ['E', 'Eigene Vorgangsbeschreibung', 18],
];
const TF = [
  ['Eine Vorgangsbeschreibung steht im Präsens (Gegenwart).', true],
  ['Sie ist so genau, dass man den Vorgang ohne Video nachmachen kann.', true],
  ['Meinungen wie „absolut satisfying“ oder „Kein Witz!“ gehören hinein.', false],
  ['Die Arbeitsschritte stehen in der richtigen Reihenfolge.', true],
  ['Am besten beginnt jeder Satz mit „Dann“.', false],
  ['Mengen, Zeiten und Temperaturen müssen genau stimmen.', true],
];
const ING = [['125 g', 'weiche Butter'], ['100 g', 'brauner Zucker'], ['50 g', 'weißer Zucker'], ['1 Päckchen', 'Vanillezucker', true],
  ['1', 'Ei'], ['200 g', 'Mehl'], ['½ TL', 'Backpulver'], ['1 TL', 'Zimt'], ['1 Prise', 'Salz', true], ['100 g', 'Schokotropfen']];
const TOOLS_TICK = ['Küchenwaage', 'Nudelholz', 'Handrührgerät', 'Ausstechform', 'Esslöffel', 'Schneebesen', 'Topflappen', 'Spritzbeutel'];
const STEPS = [ // [Satz, richtige Nummer]
  ['Die Schokotropfen hebt man mit einem Löffel unter.', 5],
  ['Man heizt den Backofen auf 180 °C Ober-/Unterhitze vor und belegt das Backblech mit Backpapier.', 1],
  ['Nach 10 bis 12 Minuten nimmt man die Cookies heraus, sobald der Rand goldbraun ist.', 7],
  ['Butter, brauner und weißer Zucker und Vanillezucker werden etwa zwei Minuten cremig gerührt.', 2],
  ['Mit einem Esslöffel setzt man walnussgroße Teigkugeln mit etwa 5 cm Abstand auf das Blech und drückt sie leicht flach.', 6],
  ['Das Ei wird dazugegeben und kurz untergerührt.', 3],
  ['Die Cookies bleiben fünf Minuten auf dem Blech liegen und kühlen danach auf dem Kuchengitter aus.', 8],
  ['Mehl, Backpulver, Zimt und Salz gibt man dazu und rührt nur kurz, bis kein Mehl mehr zu sehen ist.', 4],
];
const QUOTES = [
  ['„Pro-Tipp Nummer eins, und den vergessen echt alle: Ofen zuerst an! 180 Grad, Ober- und Unterhitze.“', 'Zuerst heizt man …'],
  ['„Ei rein, kurz unterrühren. Easy.“', 'Danach wird …'],
  ['„Sobald kein Mehl mehr zu sehen ist: Stopp! Finger weg vom Mixer!“', 'Man rührt nur so lange, bis …'],
  ['„Topflappen an und Blech raus. Jetzt brauchst du starke Nerven: 5 Minuten auf dem Blech liegen lassen!“', 'Mit Topflappen nimmt man …'],
];
const CHECK = [
  'Mein Text hat eine Überschrift, eine Einleitung, alle 8 Arbeitsschritte und einen Schluss.',
  'Alle Mengen, Zeiten und die Temperatur stimmen mit meinen Notizen aus Teil B überein.',
  'Ich habe im Präsens und mit „man“ oder im Passiv geschrieben, ohne „ich“ und „du“.',
  'Ich habe keine Ausrufe, keine englischen Wörter und keine Meinungen aus dem Video übernommen.',
  'Meine Sätze beginnen unterschiedlich.',
];

function student(easy) {
  const out = [];
  out.push(new Paragraph({ heading: 'Title', children: [r('Leistungsnachweis: Vorgangsbeschreibung')] }));
  out.push(p([r('Weihnachtscookies backen', { size: 26, color: RED, bold: true }), r(easy ? '   ·   mit Wörterhilfe' : '', { size: 22, color: GREY })], { spacing: { after: 180 } }));
  { const w = [3500, 1550, 2088, 2500];
    out.push(table(w, [new TableRow({ height: { value: 560, rule: HeightRule.ATLEAST }, children: [
      cell([p([r('Name: ', { bold: true })], { spacing: { after: 0 } })], w[0], { va: VerticalAlign.CENTER }),
      cell([p([r('Klasse: ', { bold: true })], { spacing: { after: 0 } })], w[1], { va: VerticalAlign.CENTER }),
      cell([p([r('Datum: ', { bold: true })], { spacing: { after: 0 } })], w[2], { va: VerticalAlign.CENTER }),
      cell([p([r('Punkte:  ', { bold: true }), r('____ / 50')], { spacing: { after: 0 } })], w[3], { fill: SOFT, va: VerticalAlign.CENTER }),
    ] })])); }
  out.push(spacer(easy ? 120 : 200));
  out.push(infoBox('So läuft der Leistungsnachweis ab', easy ? [
    np([r('Video ansehen. ', { bold: true }), r('Lies dabei schon Teil B.')]),
    np([r('Video noch einmal ansehen. ', { bold: true }), r('Fülle dabei Teil B aus.')]),
    np([r('Teile A, C, D und E bearbeiten. ', { bold: true }), r('Am Ende den Selbstcheck machen.')], 'num', 0),
  ] : [
    np([r('Erster Durchgang: ', { bold: true }), r('Du siehst das Video „Weihnachtscookies“ an. Lies dabei schon die Aufgaben in Teil B.')]),
    np([r('Zweiter Durchgang: ', { bold: true }), r('Du siehst das Video noch einmal. Fülle dabei Teil B aus.')]),
    np([r('Danach ', { bold: true }), r('bearbeitest du die Teile A, C, D und E in Ruhe. Prüfe am Ende deinen Text mit dem Selbstcheck.')], 'num', 0),
  ]));
  out.push(spacer(easy ? 40 : 160));
  { const w = [900, 7038, 1700];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Teil', w[0]), hc('Inhalt', w[1]), hc('Punkte', w[2], AlignmentType.CENTER)] }),
      ...PARTS.map(([l, t, n], i) => new TableRow({ children: [cell(l, w[0], { run: { bold: true }, fill: i % 2 ? undefined : SOFT, tight: true }), cell(t, w[1], { fill: i % 2 ? undefined : SOFT, tight: true }),
        cell([p([r(`___ / ${n}`)], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[2], { fill: i % 2 ? undefined : SOFT, tight: true })] })),
      new TableRow({ children: [cell('', w[0], { tight: true }), cell('Gesamt', w[1], { run: { bold: true }, tight: true }), cell([p([r('___ / 50', { bold: true })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[2], { tight: true })] }),
    ])); }
  if (easy) {
    out.push(spacer(40));
    const OPS = [['kreuze an', 'Kreuz ins richtige Kästchen'], ['ergänze', 'fehlendes Wort in die Lücke'], ['nummeriere', 'Zahlen 1 bis 8 in der richtigen Reihenfolge'],
      ['formuliere um', 'dasselbe mit sachlichen Worten sagen'], ['sachlich', 'ohne Gefühle, Ausrufe und Meinung'], ['Präsens', 'Gegenwart: man heizt, man rührt']];
    const w = [1500, 3319, 1500, 3319];
    out.push(table([TW], [new TableRow({ children: [cell([p([r('Wörterhilfe: Was sollst du tun?', { bold: true, color: RED, size: 22 })], { spacing: { after: 0 } })], TW, { fill: SOFT, tight: true, borders: { top: { style: BorderStyle.SINGLE, size: 12, color: RED }, bottom: none, left: none, right: none } })] })]));
    out.push(table(w, [0, 1, 2].map(i => new TableRow({ children: [0, 1].flatMap(c => { const [a, b] = OPS[i * 2 + c];
      return [cell(a, w[c * 2], { fill: SOFT, tight: true, borders: noBorders, run: { bold: true, size: 20 } }), cell(b, w[c * 2 + 1], { fill: SOFT, tight: true, borders: noBorders, run: { size: 20 } })]; }) }))));
  }

  // ----- Teil A -----
  out.push(teil('A', PARTS[0][1], 8));
  out.push(task('A1', 'Kreuze an: richtig oder falsch?', 6));
  { const w = [7438, 1100, 1100];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Aussage', w[0]), hc('richtig', w[1], AlignmentType.CENTER), hc('falsch', w[2], AlignmentType.CENTER)] }),
      ...TF.map(([t], i) => new TableRow({ cantSplit: true, children: [cell(`${i + 1}. ${t}`, w[0], { tight: true }),
        ...[1, 2].map(k => cell([p([r(cb, { size: 28 })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[k], { tight: true, va: VerticalAlign.CENTER }))] }))])); }
  out.push(task('A2', [r('Im Video sagt der Sprecher „Easy.“ und „Kein Witz!“. ', { bold: true }), r('Erkläre, warum solche Ausrufe nicht in eine Vorgangsbeschreibung gehören.', { bold: true })], 2));
  if (easy) out.push(p([r('Wörterhilfe: ', { bold: true, color: RED, size: 20 }), r('sachlich · Meinung · Leser · genau · wichtig · nachmachen', { size: 20 })], { spacing: { after: 0 }, keepNext: true }));
  out.push(lines(easy ? 2 : 3, easy ? 420 : 520, easy ? ['Solche Ausrufe gehören nicht hinein, weil'] : []));

  // ----- Teil B -----
  out.push(teil('B', PARTS[1][1], 8, true));
  out.push(p([r('Bearbeite diesen Teil beim zweiten Ansehen des Videos.', { color: GREY, italics: true })], { spacing: { after: 60 } }));
  out.push(task('B1', 'Ergänze die fehlenden Mengen für ca. 20 Cookies.', 4));
  if (easy) out.push(wordBox('Wortkasten (jede Menge passt genau einmal)', ['½ TL', '1', '1 TL', '50 g', '100 g', '100 g', '125 g', '200 g']));
  { const half = [ING.slice(0, 5), ING.slice(5)], w = [1700, 2969, 300, 1700, 2969];
    const row = i => new TableRow({ height: { value: 470, rule: HeightRule.ATLEAST }, children: [0, 1].flatMap(c => {
      const [q, n, given] = half[c][i], col = [
        cell(given ? [p([r(q, { bold: true })], { spacing: { after: 0 } })] : '', w[c * 3], { va: VerticalAlign.BOTTOM, tight: true, fill: given ? SOFT : undefined, borders: { top: none, left: none, right: none, bottom: thin } }),
        cell(n, w[c * 3 + 1], { va: VerticalAlign.BOTTOM, tight: true, borders: noBorders })];
      return c === 0 ? [...col, cell('', w[2], { borders: noBorders })] : col; }) });
    out.push(table(w, [0, 1, 2, 3, 4].map(row))); }
  if (easy) {
    out.push(task('B2', 'Kreuze die vier Arbeitsmittel an, die im Video vorkommen.', 2));
    const w = [2410, 2409, 2410, 2409];
    out.push(table(w, [0, 1].map(rw => new TableRow({ children: [0, 1, 2, 3].map(c => cell(cb + '  ' + TOOLS_TICK[rw * 4 + c], w[c], { tight: true, borders: noBorders })) }))));
    out.push(task('B3', 'Kreuze an.', 2));
    const w2 = [3200, 2146, 2146, 2146];
    out.push(table(w2, [
      new TableRow({ children: [cell('Backofentemperatur', w2[0], { run: { bold: true }, tight: true, borders: noBorders }), ...['160 °C', '180 °C', '220 °C'].map((t, i) => cell(cb + '  ' + t, w2[i + 1], { tight: true, borders: noBorders }))] }),
      new TableRow({ children: [cell('Backzeit', w2[0], { run: { bold: true }, tight: true, borders: noBorders }), ...['5–7 Minuten', '10–12 Minuten', '20–25 Minuten'].map((t, i) => cell(cb + '  ' + t, w2[i + 1], { tight: true, borders: noBorders }))] }),
    ]));
  } else {
    out.push(task('B2', 'Nenne vier Arbeitsmittel, die man für die Cookies braucht.', 2));
    out.push(lines(2, 480));
    out.push(task('B3', 'Notiere die Backofentemperatur mit Heizart und die Backzeit.', 2));
    const w = [2400, 7238];
    out.push(table(w, ['Temperatur und Heizart:', 'Backzeit:'].map(t => new TableRow({ height: { value: 480, rule: HeightRule.ATLEAST }, children: [
      cell([p([r(t, { bold: true })], { spacing: { after: 0 } })], w[0], { va: VerticalAlign.BOTTOM, tight: true, borders: noBorders }),
      cell('', w[1], { va: VerticalAlign.BOTTOM, tight: true, borders: { top: none, left: none, right: none, bottom: thin } })] }))));
  }

  // ----- Teil C -----
  out.push(teil('C', PARTS[2][1], 8));
  out.push(task('C1', 'Die Arbeitsschritte sind durcheinandergeraten. Nummeriere sie in der richtigen Reihenfolge von 1 bis 8.', 8));
  if (easy) out.push(p([r('Tipp: ', { bold: true, color: RED }), r('Denke an den Pro-Tipp aus dem Video: Was muss ganz am Anfang passieren?')], { spacing: { after: 100 } }));
  { const w = [1000, 8638];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Nr.', w[0], AlignmentType.CENTER), hc('Arbeitsschritt', w[1])] }),
      ...STEPS.map(([t], i) => new TableRow({ cantSplit: true, height: { value: 540, rule: HeightRule.ATLEAST }, children: [
        cell([p([r('')], { spacing: { after: 0 } })], w[0], { fill: SOFT }),
        cell(t, w[1], { va: VerticalAlign.CENTER, tight: true })] }))])); }

  // ----- Teil D -----
  out.push(teil('D', PARTS[3][1], 8));
  out.push(task('D1', 'Diese Sätze stammen aus dem Video. Formuliere sie so um, dass sie in eine Vorgangsbeschreibung passen: sachlich, im Präsens, mit „man“ oder im Passiv.', 8));
  if (easy) out.push(wordBox('Wörterhilfe', ['vorheizen', 'Ober-/Unterhitze', 'hinzufügen', 'unterrühren', 'nicht mehr sichtbar', 'herausnehmen', 'liegen lassen']));
  QUOTES.forEach(([q, start], i) => {
    out.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 40 }, tabStops: [{ type: TabStopType.RIGHT, position: TW }],
      children: [r(`${i + 1}.  `, { bold: true, color: RED }), r(q, { italics: true }), r('\t___ / 2', { color: GREY, size: 20 })] }));
    out.push(lines(2, 500, easy ? [start] : []));
  });

  // ----- Teil E -----
  out.push(teil('E', PARTS[4][1], 18));
  out.push(task('E1', [r('Schreibe eine vollständige Vorgangsbeschreibung mit dem Titel „Weihnachtscookies backen“.', { bold: true })], 18));
  out.push(p([r('Dein Text braucht eine Überschrift, eine Einleitung (Was? Für wie viele?), alle 8 Arbeitsschritte mit den genauen Angaben und einen Schluss. Die Zutatenliste musst du nicht abschreiben. Nutze deine Ergebnisse aus B, C und D.', { color: GREY })], { spacing: { after: 100 } }));
  if (easy) out.push(table([TW], [new TableRow({ children: [cell([
    p([r('Wörterhilfe', { bold: true, color: RED, size: 20 })], { spacing: { after: 40 } }),
    p([r('Satzanfänge: ', { bold: true }), r('Zuerst … · Danach … · Anschließend … · Nun … · Sobald …, … · Nach … Minuten … · Zum Schluss …')], { spacing: { after: 40 } }),
    p([r('Verben: ', { bold: true }), r('vorheizen · belegen · cremig rühren · unterrühren · unterheben · abstechen · flach drücken · backen · herausnehmen · auskühlen lassen · aufbewahren')], { spacing: { after: 0 } }),
  ], TW, { fill: SOFT })] })]));
  const lab = (t, hint) => p([r(t, { bold: true }), r(hint ? '  ' + hint : '', { color: GREY })], { spacing: { before: 80, after: 0 }, keepNext: true });
  out.push(lab('Überschrift')); out.push(lines(1, 540));
  out.push(lab('Einleitung', '(Was wird gebacken? Für wie viele?)')); out.push(lines(2));
  out.push(lab('Arbeitsschritte')); out.push(lines(easy ? 14 : 20));
  out.push(lab('Schluss', '(Auskühlen, Aufbewahrung)')); out.push(lines(2));
  out.push(spacer(140));
  out.push(infoBox('Selbstcheck vor der Abgabe', CHECK.map((c, i) => p([r(cb + '  ', { size: 26 }), r(c)], { spacing: { after: i === CHECK.length - 1 ? 0 : 40 } }))));
  return out;
}

// ---------------- Erwartungshorizont ----------------
const RASTER = [
  ['Aufbau', [['Passende Überschrift', 1], ['Einleitung: Was wird gebacken, für ca. 20 Stück', 1], ['Übersichtlich gegliedert (Absätze oder Nummerierung)', 1], ['Schluss: Auskühlen auf dem Gitter, Aufbewahrung in der Dose', 1]]],
  ['Inhalt', [['Alle 8 Arbeitsschritte in der richtigen Reihenfolge (je 0,5 P.)', 4], ['Genaue Angaben: 180 °C Ober-/Unterhitze, ca. 2 Min., walnussgroß, 5 cm Abstand, 10–12 Min., 5 Min. auf dem Blech (je 0,5 P., max. 3)', 3], ['Wichtige Hinweise: nur kurz rühren, Mitte darf noch weich sein', 1]]],
  ['Sprache', [['Durchgehend im Präsens', 2], ['Sachlich mit „man“ oder Passiv: kein „ich“/„du“, keine Ausrufe, keine Anglizismen', 2], ['Abwechslungsreiche Satzanfänge, treffende Verben', 1], ['Rechtschreibung und Zeichensetzung', 1]]],
];
function teacher() {
  const out = [];
  out.push(new Paragraph({ heading: 'Title', children: [r('Erwartungshorizont')] }));
  out.push(p([r('Leistungsnachweis Vorgangsbeschreibung „Weihnachtscookies backen“ · beide Versionen', { color: GREY })], { spacing: { after: 160 } }));
  out.push(p([r('Überblick. ', { bold: true }), r('Der Leistungsnachweis hat 50 Punkte in fünf Teilen. Beide Versionen haben dieselben Aufgabennummern und dieselben Punkte je Aufgabe. So korrigierst du mit einem Erwartungshorizont.')]));
  { const w = [800, 5838, 1700, 1300];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Teil', w[0]), hc('Inhalt', w[1]), hc('Grundlage', w[2]), hc('Punkte', w[3], AlignmentType.CENTER)] }),
      ...PARTS.map(([l, t, n], i) => new TableRow({ children: [cell(l, w[0], { run: { bold: true }, tight: true }), cell(t, w[1], { tight: true }),
        cell(['Merkwissen', 'Video, 2. Durchgang', 'Video', 'Video (Zitate)', 'alles'][i], w[2], { tight: true }), cell([p([r(String(n))], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[3], { tight: true })] })),
      new TableRow({ children: [cell('', w[0], { tight: true, fill: SOFT }), cell('Gesamt', w[1], { run: { bold: true }, tight: true, fill: SOFT }), cell('', w[2], { tight: true, fill: SOFT }), cell([p([r('50', { bold: true })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[3], { tight: true, fill: SOFT })] }),
    ])); }
  out.push(p([r('Unterschied der Versionen. ', { bold: true }), r('Mittelschwer verlangt freie Antworten. Die Version mit Wörterhilfe setzt dieselben Inhalte mit Wortkästen, Ankreuzen (B2, B3) und Satzanfängen (A2, D1) um. Oben stehen eine Erklärung der Operatoren und eine Wörterhilfe. Ob die leichte Version mit demselben Schlüssel bewertet wird, entscheidest du nach eurer Schulregelung.')], { spacing: { before: 160, after: 100 } }));
  out.push(p([r('Durchführung (ca. 45 Minuten). ', { bold: true }), r('Video „Weihnachtscookies_Testvideo.mp4“ (3:34 Min.) zweimal zeigen: erst nur ansehen, beim zweiten Mal Teil B ausfüllen. Danach Teile A, C, D und E in Einzelarbeit. Im Video sind alle Mengen eingeblendet, die Sprache ist bewusst im Influencer-Stil.')], { spacing: { after: 100 } }));
  out.push(p([r('Kopien: ', { bold: true }), r('Test je Schüler 2 Blätter (4 Seiten), Erwartungshorizont nur für dich.')]));

  out.push(new Paragraph({ heading: 'Heading1', children: [r('Lösungen Teil A bis D')] }));
  out.push(h2('Teil A (8 P.)'));
  out.push(p([r('A1 (je 1 P.): ', { bold: true }), r(TF.map(([, v], i) => `${i + 1} ${v ? 'richtig' : 'falsch'}`).join(' · '))]));
  out.push(p([r('A2 (2 P.): ', { bold: true }), r('Eine Vorgangsbeschreibung ist sachlich (1 P.). Ausrufe und Meinungen helfen dem Leser nicht, den Vorgang genau nachzumachen (1 P.).')]));
  out.push(h2('Teil B (8 P.)'));
  out.push(p([r('B1 (je 0,5 P.): ', { bold: true }), r('125 g Butter · 100 g brauner Zucker · 50 g weißer Zucker · 1 Ei · 200 g Mehl · ½ TL Backpulver · 1 TL Zimt · 100 g Schokotropfen')]));
  out.push(p([r('B2 (je 0,5 P.): ', { bold: true }), r('vier aus: Küchenwaage, Rührschüssel, Handrührgerät, Esslöffel, Backblech mit Backpapier, Topflappen, Kuchengitter. Leichte Version: Küchenwaage, Handrührgerät, Esslöffel, Topflappen (falsche Kreuze heben richtige auf).')]));
  out.push(p([r('B3 (je 1 P.): ', { bold: true }), r('180 °C Ober-/Unterhitze (mittelschwer: 0,5 P. ohne Heizart) · 10–12 Minuten')]));
  out.push(h2('Teil C (8 P.)'));
  { const order = STEPS.map(([, n]) => n);
    out.push(p([r('Richtige Nummern von oben nach unten: ', { bold: true }), r(order.join(' – '))]));
    out.push(p([r('Je richtig platziertem Schritt 1 P. Folgefehler: Ist nur ein Paar vertauscht, gibt es 6 P.', { color: GREY })])); }
  out.push(h2('Teil D (8 P.)'));
  out.push(p([r('Je Satz 1 P. für den vollständigen Inhalt, 1 P. für sachliche Sprache (Präsens, „man“/Passiv, keine Ausrufe). Beispiele:', { color: GREY })]));
  [['1', 'Zuerst heizt man den Backofen auf 180 °C Ober-/Unterhitze vor.'],
   ['2', 'Danach wird das Ei hinzugefügt und kurz untergerührt.'],
   ['3', 'Man rührt nur so lange, bis kein Mehl mehr zu sehen ist.'],
   ['4', 'Mit Topflappen nimmt man das Blech aus dem Ofen. Die Cookies bleiben noch fünf Minuten auf dem Blech liegen.']]
    .forEach(([n, t]) => out.push(new Paragraph({ numbering: { reference: 'num2', level: 0 }, spacing: { after: 60 }, children: [r(t)] })));

  out.push(new Paragraph({ heading: 'Heading1', children: [r('Teil E: Bewertungsraster (18 P.)')] }));
  { const w = [7238, 1200, 1200];
    const rows = [new TableRow({ tableHeader: true, children: [hc('Kriterium', w[0]), hc('möglich', w[1], AlignmentType.CENTER), hc('erreicht', w[2], AlignmentType.CENTER)] })];
    RASTER.forEach(([g, items]) => {
      rows.push(new TableRow({ children: [cell(g, w[0], { fill: SOFT, run: { bold: true }, tight: true }), cell([p([r(String(items.reduce((a, [, n]) => a + n, 0)), { bold: true })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[1], { fill: SOFT, tight: true }), cell('', w[2], { fill: SOFT, tight: true })] }));
      items.forEach(([t, n]) => rows.push(new TableRow({ children: [cell(t, w[0], { tight: true }), cell([p([r(String(n))], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[1], { tight: true }), cell('', w[2], { tight: true })] })));
    });
    out.push(table(w, rows)); }
  out.push(h2('Musterlösung Teil E'));
  [
    ['Weihnachtscookies backen', true],
    ['Mit diesem Rezept bäckt man etwa 20 Schoko-Zimt-Cookies. Man braucht dafür ungefähr eine halbe Stunde.'],
    ['Zuerst heizt man den Backofen auf 180 °C Ober-/Unterhitze vor und belegt ein Backblech mit Backpapier. Danach werden die weiche Butter, der braune und der weiße Zucker und der Vanillezucker mit dem Handrührgerät etwa zwei Minuten lang hell und cremig gerührt. Anschließend gibt man das Ei dazu und rührt es kurz unter.'],
    ['Nun fügt man Mehl, Backpulver, Zimt und Salz hinzu. Diese Zutaten rührt man nur so lange unter, bis kein Mehl mehr zu sehen ist, weil die Cookies sonst hart werden. Danach hebt man die Schokotropfen mit einem Löffel unter.'],
    ['Mit einem Esslöffel sticht man walnussgroße Portionen ab, rollt sie zu Kugeln und legt sie mit etwa 5 cm Abstand auf das Blech, da sie beim Backen auseinanderlaufen. Jede Kugel wird leicht flach gedrückt. Die Cookies backen 10 bis 12 Minuten. Sie sind fertig, wenn der Rand goldbraun ist. Die Mitte darf noch weich aussehen.'],
    ['Zum Schluss nimmt man das Blech mit Topflappen aus dem Ofen. Die Cookies bleiben fünf Minuten auf dem Blech liegen und kühlen danach auf dem Kuchengitter vollständig aus. In einer Keksdose halten sie etwa eine Woche.'],
  ].forEach(([t, b]) => out.push(p([r(t, b ? { bold: true } : {})], { spacing: { after: 80 } })));

  out.push(h2('Notenschlüssel (Vorschlag, Punkte)'));
  { const g = [['1', '50 – 46'], ['2', '45,5 – 40,5'], ['3', '40 – 33,5'], ['4', '33 – 25'], ['5', '24,5 – 15'], ['6', '14,5 – 0']];
    const w = g.map(() => Math.floor(TW / 6)); w[5] = TW - w[0] * 5;
    out.push(table(w, [
      new TableRow({ children: g.map(([n], i) => hc('Note ' + n, w[i], AlignmentType.CENTER)) }),
      new TableRow({ children: g.map(([, s], i) => cell([p([r(s)], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[i], { tight: true })) }),
    ])); }
  out.push(p([r('Bitte an die Vereinbarung der Fachschaft anpassen.', { color: GREY })], { spacing: { before: 80 } }));
  return out;
}

// ---------------- Lösungsblatt: exakt wie der Test (leichte Fassung, Stand Word-Überarbeitung) ----------------
const BLUE = '1F5FAF';
const sol = (t, o = {}) => r(t, { color: BLUE, bold: true, ...o });
const solNote = t => r('  ' + t, { color: BLUE, italics: true, size: 18 });
const X = '☒';
// Zeilen mit Lösungstext (Text wird auf die Zeilen verteilt)
function solLines(n, height, texts, prefill = []) {
  return table([TW], Array.from({ length: n }, (_, i) => new TableRow({
    height: { value: height, rule: HeightRule.EXACT },
    children: [cell([p([...(prefill[i] ? [r(prefill[i] + ' ', { color: GREY, italics: true })] : []), ...(texts[i] ? [sol(texts[i], { bold: false })] : [])], { spacing: { after: 0 } })], TW,
      { borders: { top: none, left: none, right: none, bottom: thin }, va: VerticalAlign.BOTTOM })],
  })));
}
function wrap(text, max) {
  const out = []; let cur = '';
  text.split(' ').forEach(w => { if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
  if (cur) out.push(cur); return out;
}
function solution() {
  const out = [];
  out.push(new Paragraph({ heading: 'Title', children: [r('Leistungsnachweis: Vorgangsbeschreibung')] }));
  out.push(p([r('Weihnachtscookies backen', { size: 26, color: RED, bold: true }), r('\tLÖSUNG / ERWARTUNGSHORIZONT', { size: 24, color: BLUE, bold: true })], { tabStops: [{ type: TabStopType.RIGHT, position: TW }], spacing: { after: 180 } }));
  { const w = [3500, 1550, 2088, 2500];
    out.push(table(w, [new TableRow({ height: { value: 560, rule: HeightRule.ATLEAST }, children: [
      cell([p([r('Name: ', { bold: true })], { spacing: { after: 0 } })], w[0], { va: VerticalAlign.CENTER }),
      cell([p([r('Klasse: ', { bold: true })], { spacing: { after: 0 } })], w[1], { va: VerticalAlign.CENTER }),
      cell([p([r('Datum: ', { bold: true })], { spacing: { after: 0 } })], w[2], { va: VerticalAlign.CENTER }),
      cell([p([r('Punkte:  ', { bold: true }), r('____ / 50')], { spacing: { after: 0 } })], w[3], { fill: SOFT, va: VerticalAlign.CENTER }),
    ] })])); }
  out.push(spacer(120));
  out.push(infoBox('So läuft der Leistungsnachweis ab', [
    np([r('Video ansehen. ', { bold: true }), r('Lies dabei schon Teil B.')]),
    np([r('Video noch einmal ansehen. ', { bold: true }), r('Fülle dabei Teil B aus.')]),
    np([r('Teile A, C, D und E bearbeiten. ', { bold: true }), r('Am Ende den Selbstcheck machen.')], 'num', 0),
  ]));
  out.push(spacer(160));
  { const w = [900, 7038, 1700];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Teil', w[0]), hc('Inhalt', w[1]), hc('Punkte', w[2], AlignmentType.CENTER)] }),
      ...PARTS.map(([l, t, n], i) => new TableRow({ children: [cell(l, w[0], { run: { bold: true }, fill: i % 2 ? undefined : SOFT, tight: true }), cell(t, w[1], { fill: i % 2 ? undefined : SOFT, tight: true }),
        cell([p([r(`___ / ${n}`)], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[2], { fill: i % 2 ? undefined : SOFT, tight: true })] })),
      new TableRow({ children: [cell('', w[0], { tight: true }), cell('Gesamt', w[1], { run: { bold: true }, tight: true }), cell([p([r('___ / 50', { bold: true })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[2], { tight: true })] }),
    ])); }

  // ----- Teil A -----
  out.push(teil('A', PARTS[0][1], 8));
  out.push(task('A1', [r('Kreuze an: richtig oder falsch?', { bold: true }), solNote('je 1 P.')], 6));
  { const w = [7438, 1100, 1100];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Aussage', w[0]), hc('richtig', w[1], AlignmentType.CENTER), hc('falsch', w[2], AlignmentType.CENTER)] }),
      ...TF.map(([t, v], i) => new TableRow({ cantSplit: true, children: [cell(`${i + 1}. ${t}`, w[0], { tight: true }),
        ...[1, 2].map(k => { const hit = (k === 1) === v; return cell([p([hit ? sol(X, { size: 28 }) : r(cb, { size: 28 })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[k], { tight: true, va: VerticalAlign.CENTER }); })] }))])); }
  out.push(task('A2', [r('Im Video sagt der Sprecher „Easy.“ und „Kein Witz!“. ', { bold: true }), r('Erkläre, warum solche Ausrufe nicht in eine Vorgangsbeschreibung gehören.', { bold: true })], 2));
  out.push(p([r('Wörterhilfe: ', { bold: true, color: RED, size: 20 }), r('sachlich · Meinung · Leser · genau · wichtig · nachmachen', { size: 20 })], { spacing: { after: 0 }, keepNext: true }));
  out.push(solLines(2, 420, ['eine Vorgangsbeschreibung sachlich ist (1 P.).', 'Ausrufe und Meinungen helfen dem Leser nicht, den Vorgang genau nachzumachen (1 P.).'], ['Solche Ausrufe gehören nicht hinein, weil']));

  // ----- Teil B -----
  out.push(teil('B', PARTS[1][1], 8, true));
  out.push(p([r('Bearbeite diesen Teil beim zweiten Ansehen des Videos.', { color: GREY, italics: true })], { spacing: { after: 60 } }));
  out.push(task('B1', [r('Ergänze die fehlenden Mengen für ca. 20 Cookies.', { bold: true }), solNote('je 0,5 P.')], 4));
  out.push(wordBox('Wortkasten (jede Menge passt genau einmal)', ['½ TL', '1', '1 TL', '50 g', '100 g', '100 g', '125 g', '200 g']));
  { const half = [ING.slice(0, 5), ING.slice(5)], w = [1700, 3119, 1700, 3119];
    out.push(table(w, [0, 1, 2, 3, 4].map(i => new TableRow({ height: { value: 470, rule: HeightRule.ATLEAST }, children: [0, 1].flatMap(c => {
      const [q, n, given] = half[c][i];
      return [cell([p([given ? r(q, { bold: true }) : sol(q)], { spacing: { after: 0 } })], w[c * 2], { va: VerticalAlign.CENTER, tight: true, fill: given ? SOFT : undefined }),
        cell(n, w[c * 2 + 1], { va: VerticalAlign.CENTER, tight: true })]; }) })))); }
  out.push(task('B2', [r('Kreuze die vier Arbeitsmittel an, die im Video vorkommen.', { bold: true }), solNote('je 0,5 P., falsche Kreuze heben richtige auf')], 2));
  { const RIGHT = ['Küchenwaage', 'Handrührgerät', 'Esslöffel', 'Topflappen'], w = [2410, 2409, 2410, 2409];
    out.push(table(w, [0, 1].map(rw => new TableRow({ children: [0, 1, 2, 3].map(c => { const t = TOOLS_TICK[rw * 4 + c];
      return cell([p(RIGHT.includes(t) ? [sol(X), r('  ' + t)] : [r(cb + '  ' + t)], { spacing: { after: 0 } })], w[c], { tight: true, borders: noBorders }); }) })))); }
  out.push(task('B3', [r('Kreuze an.', { bold: true }), solNote('je 1 P.')], 2));
  { const w2 = [3200, 2146, 2146, 2146];
    const opt = (t, ok, wd) => cell([p(ok ? [sol(X), r('  ' + t)] : [r(cb + '  ' + t)], { spacing: { after: 0 } })], wd, { tight: true, borders: noBorders });
    out.push(table(w2, [
      new TableRow({ children: [cell('Backofentemperatur', w2[0], { run: { bold: true }, tight: true, borders: noBorders }), ...['160 °C', '180 °C', '220 °C'].map((t, i) => opt(t, i === 1, w2[i + 1]))] }),
      new TableRow({ children: [cell('Backzeit', w2[0], { run: { bold: true }, tight: true, borders: noBorders }), ...['5–7 Minuten', '10–12 Minuten', '20–25 Minuten'].map((t, i) => opt(t, i === 1, w2[i + 1]))] }),
    ])); }

  // ----- Teil C -----
  out.push(teil('C', PARTS[2][1], 8));
  out.push(task('C1', [r('Die Arbeitsschritte sind durcheinandergeraten. Nummeriere sie in der richtigen Reihenfolge von 1 bis 8.', { bold: true }), solNote('je 1 P.')], 8));
  { const w = [1000, 8638];
    out.push(table(w, [new TableRow({ tableHeader: true, children: [hc('Nr.', w[0], AlignmentType.CENTER), hc('Arbeitsschritt', w[1])] }),
      ...STEPS.map(([t, n]) => new TableRow({ cantSplit: true, height: { value: 540, rule: HeightRule.ATLEAST }, children: [
        cell([p([sol(String(n), { size: 28 })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[0], { fill: SOFT, va: VerticalAlign.CENTER }),
        cell(t, w[1], { va: VerticalAlign.CENTER, tight: true })] }))])); }
  out.push(p([r('Ist nur ein Paar vertauscht: 6 P.', { color: BLUE, italics: true, size: 18 })], { spacing: { before: 60, after: 0 } }));

  // ----- Teil D -----
  out.push(teil('D', PARTS[3][1], 8, true));
  out.push(task('D1', [r('Diese Sätze stammen aus dem Video. Formuliere sie so um, dass sie in eine Vorgangsbeschreibung passen: sachlich, im Präsens, mit „man“ oder im Passiv.', { bold: true })], 8));
  out.push(wordBox('Wörterhilfe', ['vorheizen', 'Ober-/Unterhitze', 'hinzufügen', 'unterrühren', 'nicht mehr sichtbar', 'herausnehmen', 'liegen lassen']));
  const DSOL = [
    ['den Backofen auf 180 °C Ober-/Unterhitze vor.', ''],
    ['das Ei hinzugefügt und kurz untergerührt.', ''],
    ['kein Mehl mehr zu sehen ist. Dann hört man sofort', 'mit dem Rühren auf.'],
    ['das Blech aus dem Ofen. Die Cookies bleiben noch', 'fünf Minuten auf dem Blech liegen.'],
  ];
  QUOTES.forEach(([q, start], i) => {
    out.push(new Paragraph({ keepNext: true, spacing: { before: 120, after: 40 }, tabStops: [{ type: TabStopType.RIGHT, position: TW }],
      children: [r(`${i + 1}.  `, { bold: true, color: RED }), r(q, { italics: true }), r('\t___ / 2', { color: GREY, size: 20 })] }));
    out.push(solLines(2, 500, DSOL[i], [start]));
  });
  out.push(p([r('Je Satz: 1 P. vollständiger Inhalt, 1 P. sachliche Sprache (Präsens, „man“/Passiv, keine Ausrufe). Sinngemäße Lösungen sind richtig.', { color: BLUE, italics: true, size: 18 })], { spacing: { before: 100 } }));

  // ----- Teil E -----
  out.push(teil('E', PARTS[4][1], 18, true));
  out.push(task('E1', [r('Schreibe eine vollständige Vorgangsbeschreibung mit dem Titel „Weihnachtscookies backen“.', { bold: true })], 18));
  out.push(p([r('Dein Text braucht eine Überschrift, eine Einleitung (Was? Für wie viele?), alle 8 Arbeitsschritte mit den genauen Angaben und einen Schluss. Die Zutatenliste musst du nicht abschreiben. Nutze deine Ergebnisse aus B, C und D.', { color: GREY })], { spacing: { after: 100 } }));
  out.push(table([TW], [new TableRow({ children: [cell([
    p([r('Wörterhilfe', { bold: true, color: RED, size: 20 })], { spacing: { after: 40 } }),
    p([r('Satzanfänge: ', { bold: true }), r('Zuerst … · Danach … · Anschließend … · Nun … · Sobald …, … · Nach … Minuten … · Zum Schluss …')], { spacing: { after: 40 } }),
    p([r('Verben: ', { bold: true }), r('vorheizen · belegen · cremig rühren · unterrühren · unterheben · abstechen · flach drücken · backen · herausnehmen · auskühlen lassen · aufbewahren')], { spacing: { after: 0 } }),
  ], TW, { fill: SOFT })] })]));
  const lab = t => p([r(t, { bold: true })], { spacing: { before: 80, after: 0 }, keepNext: true });
  const STEPS_E = [
    '1. Zuerst heizt man den Backofen auf 180 °C Ober-/Unterhitze vor und belegt ein Backblech mit Backpapier.',
    '2. Danach werden die weiche Butter, der braune und der weiße Zucker und der Vanillezucker mit dem Handrührgerät etwa zwei Minuten hell und cremig gerührt.',
    '3. Anschließend gibt man das Ei dazu und rührt es kurz unter.',
    '4. Nun fügt man Mehl, Backpulver, Zimt und Salz hinzu und rührt nur so lange, bis kein Mehl mehr zu sehen ist.',
    '5. Danach hebt man die Schokotropfen mit einem Löffel unter.',
    '6. Mit einem Esslöffel setzt man walnussgroße Teigkugeln mit etwa 5 cm Abstand auf das Blech und drückt sie leicht flach.',
    '7. Die Cookies backen 10 bis 12 Minuten, bis der Rand goldbraun ist. Die Mitte darf noch weich aussehen.',
    '8. Mit Topflappen nimmt man das Blech heraus. Die Cookies bleiben fünf Minuten auf dem Blech liegen.',
  ].flatMap(t => wrap(t, 84));
  out.push(lab('Überschrift')); out.push(solLines(1, 540, ['Weihnachtscookies backen']));
  out.push(lab('Einleitung')); out.push(solLines(2, 510, ['Mit diesem Rezept bäckt man etwa 20 Schoko-Zimt-Cookies.', 'Man braucht dafür ungefähr eine halbe Stunde.']));
  out.push(lab('Arbeitsschritte')); out.push(solLines(Math.max(20, STEPS_E.length), 510, STEPS_E));
  out.push(lab('Schluss')); out.push(solLines(2, 510, ['Danach kühlen die Cookies auf dem Kuchengitter vollständig aus.', 'In einer Keksdose halten sie etwa eine Woche.']));
  out.push(spacer(140));
  out.push(infoBox('Selbstcheck vor der Abgabe', CHECK.map((c, i) => p([r(cb + '  ', { size: 26 }), r(c)], { spacing: { after: i === CHECK.length - 1 ? 0 : 40 } }))));
  out.push(spacer(200));
  { const w = [3800, 3000, 2838];
    out.push(table(w, [new TableRow({ height: { value: 620, rule: HeightRule.ATLEAST }, children: [
      cell([p([r('Unterschrift:', { bold: true })], { spacing: { after: 0 } })], w[0], { fill: SOFT, va: VerticalAlign.CENTER }),
      cell([p([r('Punkte:  ', { bold: true }), r('____ / 50')], { spacing: { after: 0 } })], w[1], { fill: SOFT, va: VerticalAlign.CENTER }),
      cell([p([r('Note:', { bold: true })], { spacing: { after: 0 } })], w[2], { fill: SOFT, va: VerticalAlign.CENTER }),
    ] })])); }

  // ----- Korrekturhilfe Teil E + Notenschlüssel -----
  out.push(new Paragraph({ heading: 'Heading1', pageBreakBefore: true, children: [r('Korrekturhilfe Teil E (18 P.)')] }));
  { const w = [7238, 1200, 1200];
    const rows = [new TableRow({ tableHeader: true, children: [hc('Kriterium', w[0]), hc('möglich', w[1], AlignmentType.CENTER), hc('erreicht', w[2], AlignmentType.CENTER)] })];
    RASTER.forEach(([g, items]) => {
      rows.push(new TableRow({ children: [cell(g, w[0], { fill: SOFT, run: { bold: true }, tight: true }), cell([p([r(String(items.reduce((a, [, n]) => a + n, 0)), { bold: true })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[1], { fill: SOFT, tight: true }), cell('', w[2], { fill: SOFT, tight: true })] }));
      items.forEach(([t, n]) => rows.push(new TableRow({ children: [cell(t, w[0], { tight: true }), cell([p([r(String(n))], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[1], { tight: true }), cell('', w[2], { tight: true })] })));
    });
    out.push(table(w, rows)); }
  out.push(h2('Notenschlüssel (Vorschlag, Punkte)'));
  { const g = [['1', '50 – 46'], ['2', '45,5 – 40,5'], ['3', '40 – 33,5'], ['4', '33 – 25'], ['5', '24,5 – 15'], ['6', '14,5 – 0']];
    const w = g.map(() => Math.floor(TW / 6)); w[5] = TW - w[0] * 5;
    out.push(table(w, [
      new TableRow({ children: g.map(([n], i) => hc('Note ' + n, w[i], AlignmentType.CENTER)) }),
      new TableRow({ children: g.map(([, s], i) => cell([p([r(s)], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[i], { tight: true })) }),
    ])); }
  out.push(p([r('Bitte an die Vereinbarung der Fachschaft anpassen.', { color: GREY })], { spacing: { before: 80 } }));
  return out;
}

// ---------------- Bewertungsraster Teil E (eigenes Blatt, je Schüler) ----------------
function raster() {
  const out = [];
  out.push(new Paragraph({ heading: 'Title', spacing: { before: 0, after: 20 }, children: [r('Bewertungsraster: Vorgangsbeschreibung')] }));
  out.push(p([r('Teil E · „Weihnachtscookies backen“', { size: 26, color: RED, bold: true })], { spacing: { after: 120 } }));
  { const w = [4600, 2000, 3038];
    out.push(table(w, [new TableRow({ height: { value: 560, rule: HeightRule.ATLEAST }, children: [
      cell([p([r('Name: ', { bold: true })], { spacing: { after: 0 } })], w[0], { va: VerticalAlign.CENTER }),
      cell([p([r('Klasse: ', { bold: true })], { spacing: { after: 0 } })], w[1], { va: VerticalAlign.CENTER }),
      cell([p([r('Punkte:  ', { bold: true }), r('____ / 18')], { spacing: { after: 0 } })], w[2], { fill: SOFT, va: VerticalAlign.CENTER }),
    ] })])); }
  out.push(spacer(140));
  const w = [5338, 1300, 1300, 1700];
  const ctr = (t, wd, o = {}) => cell([p([r(t, o)], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], wd, { tight: true, va: VerticalAlign.CENTER, fill: o.fill });
  const rows = [new TableRow({ tableHeader: true, children: [hc('Kriterium', w[0]), hc('möglich', w[1], AlignmentType.CENTER), hc('erreicht', w[2], AlignmentType.CENTER), hc('Bemerkung', w[3])] })];
  RASTER.forEach(([g, items]) => {
    const sum = items.reduce((a, [, n]) => a + n, 0);
    rows.push(new TableRow({ children: [cell(g, w[0], { fill: SOFT, run: { bold: true }, tight: true }), ctr(String(sum), w[1], { bold: true, fill: SOFT }), ctr('', w[2], { fill: SOFT }), cell('', w[3], { fill: SOFT, tight: true })] }));
    items.forEach(([t, n]) => rows.push(new TableRow({ cantSplit: true, height: { value: 440, rule: HeightRule.ATLEAST }, children: [cell(t, w[0], { tight: true, va: VerticalAlign.CENTER }), ctr(String(n), w[1]), ctr('', w[2]), cell('', w[3], { tight: true })] })));
  });
  rows.push(new TableRow({ height: { value: 560, rule: HeightRule.ATLEAST }, children: [cell([p([r('Gesamt Teil E', { bold: true })], { spacing: { after: 0 } })], w[0], { fill: SOFT, va: VerticalAlign.CENTER }), ctr('18', w[1], { bold: true, fill: SOFT }), ctr('', w[2], { fill: SOFT }), cell('', w[3], { fill: SOFT })] }));
  out.push(table(w, rows));
  out.push(spacer(100));
  out.push(infoBox('Hinweise zur Bewertung', [
    bullet('Reihenfolge: je richtig platziertem Arbeitsschritt 0,5 P. Ein fehlender Schritt kostet 0,5 P., die übrigen zählen weiter.'),
    bullet('Genaue Angaben: je 0,5 P. für 180 °C Ober-/Unterhitze, ca. 2 Minuten, walnussgroß, 5 cm Abstand, 10–12 Minuten, 5 Minuten auf dem Blech (höchstens 3 P.).'),
    bullet('Sprache: Einzelne Ausrutscher (z. B. ein „du“) kosten noch keinen ganzen Punkt. Durchgehend Influencer-Sprache: 0 P.'),
    new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 0 }, children: [r('Zutatenliste muss nicht abgeschrieben werden und gibt keine Punkte.')] }),
  ]));
  out.push(spacer(100));
  out.push(p([r('Rückmeldung', { bold: true, color: RED })], { spacing: { after: 0 }, keepNext: true }));
  out.push(lines(2, 440));
  return out;
}

(async () => {
  const OUTD = process.argv[2] || __dirname;
  const files = [
    ['Leistungsnachweis_Weihnachtscookies_mittelschwer.docx', docBase(student(false), 'Leistungsnachweis Vorgangsbeschreibung', 'Weihnachtscookies')],
    ['Leistungsnachweis_Weihnachtscookies_leicht.docx', docBase(student(true), 'Leistungsnachweis Vorgangsbeschreibung (mit Wörterhilfe)', 'Weihnachtscookies · mit Wörterhilfe')],
    ['Erwartungshorizont_Weihnachtscookies.docx', docBase(teacher(), 'Erwartungshorizont', 'Erwartungshorizont (Lehrkraft)')],
    ['Bewertungsraster_Vorgangsbeschreibung_Weihnachtscookies.docx', docBase(raster(), 'Bewertungsraster Vorgangsbeschreibung', 'Bewertungsraster Teil E', 'Deutsch 6 · 1. Leistungsnachweis')],
    ['Erwartungshorizont_Weihnachtscookies_leicht.docx', docBase(solution(), 'Erwartungshorizont Leistungsnachweis', 'LÖSUNG', 'Deutsch 6 · 1. Leistungsnachweis')],
  ];
  for (const [f, d] of files) fs.writeFileSync(path.join(OUTD, f), await Packer.toBuffer(d));
  console.log('ok');
})();
