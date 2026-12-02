// Erzeugt den Übungstest (Schülerfassung) und die Lösung (Lehrkraft) als .docx
// Aufruf: node build_test.js <ausgabeordner>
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
function nameRow() {
  const w = [3800, 2200, 3638];
  return table(w, [new TableRow({ children: [
    cell([p([r('Name: ', { bold: true })], { spacing: { after: 0 } })], w[0]),
    cell([p([r('Klasse: ', { bold: true })], { spacing: { after: 0 } })], w[1]),
    cell([p([r('Datum: ', { bold: true })], { spacing: { after: 0 } })], w[2]),
  ] })]);
}
const spacer = (after = 160) => new Paragraph({ children: [], spacing: { after } });

function docBase(sections, title) {
  return new Document({
    creator: 'Lehrkraft', title,
    styles: {
      default: { document: { run: { font: FONT, size: 23, color: INK } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 34, bold: true, color: RED }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true, outlineLevel: 0 } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
          run: { font: FONT, size: 26, bold: true, color: INK }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
      ],
    },
    numbering: { config: [
      { reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
      { reference: 'chk', levels: [{ level: 0, format: LevelFormat.BULLET, text: '☐', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 340 } } } }] },
      { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 440, hanging: 340 } } } }] },
    ] },
    sections: sections.map(children => ({
      properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 1000, bottom: 900, left: MARGIN, right: MARGIN } } },
      headers: { default: new Header({ children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TW }],
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: RED, space: 4 } },
        children: [r('Deutsch · Übungstest Vorgangsbeschreibung', { size: 18, color: GREY }), r('\tVanillekipferl', { size: 18, color: GREY })] })] }) },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
        children: [r('Seite ', { size: 18, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18, color: GREY })] })] }) },
      children,
    })),
  });
}

// =================== SCHÜLERFASSUNG ===================
const ING = [['250 g', 'Mehl'], ['100 g', 'gemahlene Mandeln'], ['80 g', 'Zucker'], ['1 Päckchen', 'Vanillezucker'],
  ['1 Prise', 'Salz'], ['200 g', 'kalte Butter'], ['2', 'Eigelb (von 2 Eiern)']];
const ROLL = [['50 g', 'Puderzucker'], ['2 Päckchen', 'Vanillezucker']];
const TOOLS = ['Küchenwaage', 'große Rührschüssel', 'Messer und Schneidebrett', 'Frischhaltefolie',
  'Backblech mit Backpapier', 'flacher Teller', 'Topflappen', 'Kuchengitter'];

const s1 = [
  h1('Übungstest: Vorgangsbeschreibung'),
  nameRow(), spacer(200),
  infoBox('Die Situation', [
    p('Eure Klasse plant einen Plätzchen-Nachmittag in der Adventszeit. Nicht alle konnten beim Probebacken dabei sein. Damit trotzdem alle die Vanillekipferl nachbacken können, schreibst du eine genaue Vorgangsbeschreibung.'),
  ]), spacer(200),
  h2('Deine Aufgabe'),
  new Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 80 }, children: [r('Erster Durchgang: ', { bold: true }), r('Schau dir das Video zuerst nur an. Du musst noch nichts aufschreiben.')] }),
  new Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 80 }, children: [r('Zweiter Durchgang: ', { bold: true }), r('Schau dir das Video ein zweites Mal an. Notiere dabei auf dem '), r('Notizblatt (M2)', { bold: true }), r(' in Stichworten, was in jedem Schritt gemacht wird. Achte besonders auf Mengen, Zeiten, Temperaturen und Begründungen.')] }),
  new Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 80 }, children: [r('Schreiben: ', { bold: true }), r('Schreibe mithilfe der '), r('Rezeptliste (M1)', { bold: true }), r(' und deiner Notizen eine vollständige Vorgangsbeschreibung auf das '), r('Schreibblatt (M3)', { bold: true }), r('.')] }),
  new Paragraph({ numbering: { reference: 'num', level: 0 }, spacing: { after: 160 }, children: [r('Überprüfen: ', { bold: true }), r('Lies deinen Text am Ende noch einmal genau durch und fülle dabei den '), r('Selbstcheck', { bold: true }), r(' auf der letzten Seite aus. Du kannst ihn dir auch schon vor dem Schreiben ansehen.')] }),
  p([r('Bearbeitungszeit: ', { bold: true }), r('______ Minuten          '), r('Erreichbare Punkte: ', { bold: true }), r('40')], { spacing: { after: 200 } }),
  infoBox('Merke', [
    p('Eine Vorgangsbeschreibung ist sachlich, genau und im Präsens geschrieben. Sie muss so genau sein, dass jemand die Vanillekipferl backen kann, ohne das Video gesehen zu haben.', { spacing: { after: 0 } }),
  ]),

  // ---------- M1 ----------
  h1b('M1  Rezeptliste'),
  p([r('Vanillekipferl', { bold: true, size: 28 }), r('  (für ca. 40 Stück)', { color: GREY })], { spacing: { after: 160 } }),
  (() => {
    const w = [4700, 238, 4700];
    const ingTable = table([1800, 2900], [
      new TableRow({ tableHeader: true, children: [cell('Menge', 1800, { fill: RED, run: { bold: true, color: 'FFFFFF' } }), cell('Zutat', 2900, { fill: RED, run: { bold: true, color: 'FFFFFF' } })] }),
      ...ING.map(([a, b], i) => new TableRow({ children: [cell(a, 1800, { fill: i % 2 ? 'FFFFFF' : SOFT, run: { bold: true } }), cell(b, 2900, { fill: i % 2 ? 'FFFFFF' : SOFT })] })),
      new TableRow({ children: [cell('Zum Wälzen:', 4700, { span: 2, run: { bold: true, color: RED } })] }),
      ...ROLL.map(([a, b], i) => new TableRow({ children: [cell(a, 1800, { fill: i % 2 ? 'FFFFFF' : SOFT, run: { bold: true } }), cell(b, 2900, { fill: i % 2 ? 'FFFFFF' : SOFT })] })),
    ]);
    const toolTable = table([4700], [
      new TableRow({ tableHeader: true, children: [cell('Arbeitsmittel', 4700, { fill: RED, run: { bold: true, color: 'FFFFFF' } })] }),
      ...TOOLS.map((t, i) => new TableRow({ children: [cell(t, 4700, { fill: i % 2 ? 'FFFFFF' : SOFT })] })),
    ]);
    return table(w, [new TableRow({ children: [
      cell([new Paragraph({ children: [r('Zutaten', { bold: true, size: 26 })], spacing: { after: 80 } }), ingTable], w[0], { borders: noBorders }),
      cell('', w[1], { borders: noBorders }),
      cell([new Paragraph({ children: [r('Das brauchst du außerdem', { bold: true, size: 26 })], spacing: { after: 80 } }), toolTable], w[2], { borders: noBorders }),
    ] })]);
  })(),
  spacer(240),
  infoBox('Wortspeicher', [
    p([r('Satzanfänge: ', { bold: true }), r('Zuerst … · Zunächst … · Danach … · Anschließend … · Nun … · Daraufhin … · Währenddessen … · Sobald …, … · Nachdem …, … · Kurz bevor …, … · Zum Schluss … · Abschließend …')], { spacing: { after: 120 } }),
    p([r('Verben: ', { bold: true }), r('abwiegen · in Würfel schneiden · vermischen · die Eier trennen · hinzufügen · verkneten · zu einer Kugel formen · in Folie wickeln · kühl stellen · vorheizen · mit Backpapier belegen · teilen · zu einer Rolle formen · abschneiden · zu einem Hörnchen biegen · backen · wälzen · auskühlen lassen · aufbewahren')], { spacing: { after: 120 } }),
    p([r('Begründungen: ', { bold: true }), r('…, weil … · …, damit … · …, da … · Das ist wichtig, denn …')], { spacing: { after: 0 } }),
  ]),

  // ---------- M2 ----------
  h1b('M2  Notizblatt'),
  p([r('Notiere beim zweiten Ansehen in Stichworten. Ganze Sätze sind hier nicht nötig. Der erste Schritt ist als Beispiel schon ausgefüllt.', { color: GREY })], { spacing: { after: 140 } }),
  (() => {
    const w = [1150, 4550, 3938];
    const hdr = new TableRow({ tableHeader: true, children: [
      cell('Schritt', w[0], { fill: RED, run: { bold: true, color: 'FFFFFF' } }),
      cell('Was wird gemacht?', w[1], { fill: RED, run: { bold: true, color: 'FFFFFF' } }),
      cell('Genaue Angaben, Tipps, Warum?', w[2], { fill: RED, run: { bold: true, color: 'FFFFFF' } })] });
    const rows = Array.from({ length: 12 }, (_, i) => new TableRow({ height: { value: 900, rule: HeightRule.EXACT }, cantSplit: true, children: [
      cell([p([r(String(i + 1), { bold: true, size: 28, color: RED })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[0], { fill: SOFT, va: VerticalAlign.CENTER }),
      cell(i === 0 ? [p([r('Hände waschen, Zutaten abwiegen, Butter in kleine Würfel schneiden', { italics: true, color: GREY })], { spacing: { after: 0 } })] : '', w[1]),
      cell(i === 0 ? [p([r('Butter erst zum Schluss aus dem Kühlschrank → muss kalt sein', { italics: true, color: GREY })], { spacing: { after: 0 } })] : '', w[2]),
    ] }));
    return table(w, [hdr, ...rows]);
  })(),

  // ---------- M3 ----------
  h1b('M3  Schreibblatt'),
  p([r('Schreibe deine Vorgangsbeschreibung in ganzen Sätzen. Die Zutaten und Arbeitsmittel darfst du als Liste aufschreiben.', { color: GREY })], { spacing: { after: 100 } }),
  p([r('Überschrift:', { bold: true })], { spacing: { after: 0 } }), lines(1, 560),
  spacer(120),
  p([r('Einleitung', { bold: true }), r('  (Was? Wie viele? Wie lange?)', { color: GREY })], { spacing: { after: 0 } }), lines(3),
  spacer(120),
  p([r('Zutaten und Arbeitsmittel', { bold: true })], { spacing: { after: 0 } }), lines(8),
  spacer(120),
  p([r('Arbeitsschritte', { bold: true })], { spacing: { after: 0 }, keepNext: true }), lines(46),
  spacer(120),
  p([r('Schluss', { bold: true }), r('  (Was passiert am Ende? Aufbewahrung, Tipp)', { color: GREY })], { spacing: { after: 0 }, keepNext: true }), lines(6),

  // ---------- Selbstcheck ----------
  h1b('Selbstcheck'),
  p([r('Lies deine Vorgangsbeschreibung in Ruhe durch. Kreuze bei jeder Frage ehrlich an. Wo du „teilweise“ oder „noch nicht“ ankreuzt, kannst du deinen Text jetzt noch verbessern.', { color: GREY })], { spacing: { after: 140 } }),
];

const CRIT = [
  ['Aufbau', [
    ['Passende Überschrift', 1], ['Einleitung: Was wird gebacken, Anzahl, ungefähre Dauer', 2],
    ['Zutaten und Arbeitsmittel vollständig und übersichtlich', 2], ['Hauptteil übersichtlich gegliedert (Absätze oder Nummerierung)', 1],
    ['Schluss: Auskühlen, Aufbewahrung oder abschließender Tipp', 2]]],
  ['Inhalt', [
    ['Alle 12 Arbeitsschritte vorhanden (je 1 Punkt)', 12], ['Genaue Angaben (z. B. 30 Min., 175 °C, 2 cm, 6 cm, 10–12 Min.)', 3],
    ['Begründungen und Tipps (z. B. kalte Butter, nicht zu lange kneten, noch warm wälzen)', 3]]],
  ['Sprache', [
    ['Durchgehend im Präsens', 3], ['Unpersönlich mit „man“ oder Passiv, kein „ich“/„du“, sachlicher Stil', 3],
    ['Abwechslungsreiche Satzanfänge und Verknüpfungen', 3], ['Treffende Verben und Fachbegriffe', 2],
    ['Rechtschreibung und Zeichensetzung', 3]]],
];
function ratingTable() {
  const w = [7000, 1300, 1338];
  const rows = [new TableRow({ tableHeader: true, children: [
    cell('Kriterium', w[0], { fill: RED, run: { bold: true, color: 'FFFFFF' } }),
    cell('möglich', w[1], { fill: RED, run: { bold: true, color: 'FFFFFF' } }),
    cell('erreicht', w[2], { fill: RED, run: { bold: true, color: 'FFFFFF' } })] })];
  CRIT.forEach(([group, items]) => {
    const sum = items.reduce((a, [, n]) => a + n, 0);
    rows.push(new TableRow({ children: [cell(group, w[0], { fill: SOFT, run: { bold: true } }), cell(String(sum), w[1], { fill: SOFT, run: { bold: true } }), cell('', w[2], { fill: SOFT })] }));
    items.forEach(([t, n]) => rows.push(new TableRow({ children: [cell(t, w[0]), cell(String(n), w[1]), cell('', w[2])] })));
  });
  rows.push(new TableRow({ children: [cell('Gesamt', w[0], { fill: SOFT, run: { bold: true, size: 26 } }), cell('40', w[1], { fill: SOFT, run: { bold: true, size: 26 } }), cell('', w[2], { fill: SOFT })] }));
  return table(w, rows);
}
const SELF = [
  ['Aufbau', ['Hat mein Text eine passende Überschrift?',
    'Steht in der Einleitung, was gebacken wird, wie viele Stück es werden und wie lange es ungefähr dauert?',
    'Habe ich alle Zutaten und Arbeitsmittel vollständig und übersichtlich aufgelistet?',
    'Ist mein Hauptteil übersichtlich gegliedert (Absätze oder Nummern)?',
    'Habe ich einen Schluss geschrieben (Auskühlen, Aufbewahren)?']],
  ['Inhalt', ['Habe ich alle 12 Schritte beschrieben? (Vergleiche mit deinem Notizblatt M2.)',
    'Stimmt die Reihenfolge der Schritte?',
    'Habe ich genaue Angaben gemacht (Mengen, Zeiten, Temperatur, Größen)?',
    'Habe ich wichtige Tipps begründet (mit „weil“, „damit“ oder „denn“)?']],
  ['Sprache', ['Steht mein ganzer Text im Präsens (Gegenwart)?',
    'Habe ich „man“ oder das Passiv benutzt und kein „ich“ oder „du“?',
    'Klingt mein Text sachlich, ohne Ausrufe wie „Ab in den Ofen!“?',
    'Fangen meine Sätze unterschiedlich an (nicht immer „dann“)?',
    'Habe ich treffende Verben benutzt (z. B. verkneten, wälzen, vorheizen)?',
    'Habe ich auf Rechtschreibung und Zeichensetzung geachtet?']],
];
function selfTable() {
  const w = [6338, 1100, 1100, 1100];
  const head = (t, i) => cell([p([r(t, { bold: true, color: 'FFFFFF', size: 20 })], { alignment: i ? AlignmentType.CENTER : AlignmentType.LEFT, spacing: { after: 0 } })], w[i], { fill: RED, va: VerticalAlign.CENTER });
  const box_ = i => cell([p([r('☐', { size: 28 })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[i], { va: VerticalAlign.CENTER, tight: true });
  const rows = [new TableRow({ tableHeader: true, children: ['Frage', 'ja', 'teilweise', 'noch nicht'].map(head) })];
  SELF.forEach(([group, qs]) => {
    rows.push(new TableRow({ cantSplit: true, children: [cell(group, w[0] + w[1] + w[2] + w[3], { span: 4, fill: SOFT, run: { bold: true } })] }));
    qs.forEach(q => rows.push(new TableRow({ cantSplit: true, children: [cell(q, w[0], { tight: true }), box_(1), box_(2), box_(3)] })));
  });
  return table(w, rows);
}
s1.push(selfTable(), spacer(240),
  p([r('Das mache ich beim nächsten Mal besser:', { bold: true })], { spacing: { after: 0 }, keepNext: true }), lines(3));

// =================== LÖSUNG ===================
const SOL = [
  ['Hände waschen, Zutaten abwiegen, Butter in kleine Würfel schneiden', 'Butter erst zum Schluss aus dem Kühlschrank, sie muss kalt sein'],
  ['Mehl, Mandeln, Zucker, Vanillezucker, Salz in die Schüssel geben und mischen', 'kurz mit den Händen vermischen'],
  ['2 Eier trennen; Eigelb und Butterwürfel dazugeben', 'Eiweiß wird nicht gebraucht (z. B. für Makronen)'],
  ['alles mit den Händen zu einem glatten Teig verkneten', 'zügig; nicht zu lange, sonst wird die Butter warm und der Teig klebt'],
  ['Teig zur Kugel formen, in Frischhaltefolie wickeln, kühlen', '30 Minuten Kühlschrank; nur kalter Teig lässt sich gut formen'],
  ['Backofen vorheizen, Blech mit Backpapier belegen', 'kurz vor Ende der Ruhezeit; 175 °C Ober-/Unterhitze'],
  ['Teig in 4 Stücke teilen, zu Rollen formen, Stücke abschneiden', 'Rolle daumendick; Stücke ca. 2 cm breit'],
  ['Stücke zu kleinen Würsten rollen, zu Hörnchen biegen, aufs Blech legen', 'ca. 6 cm lang; Enden dünner als die Mitte; mit Abstand legen'],
  ['Kipferl backen', 'mittlere Schiene, 10–12 Min.; fertig, wenn Spitzen leicht goldgelb (braun = zu lange)'],
  ['Puderzucker und Vanillezucker auf dem Teller mischen', 'während die Kipferl backen; 50 g + 2 Päckchen'],
  ['Blech herausnehmen, kurz abkühlen lassen, Kipferl im Zucker wälzen', 'Topflappen; ca. 2 Min.; noch warm, weil der Zucker dann besser haftet; vorsichtig, brechen leicht'],
  ['Kipferl auf dem Kuchengitter auskühlen lassen und aufbewahren', 'vollständig auskühlen; in einer Blechdose mehrere Wochen haltbar'],
];
const s2 = () => [
  h1('Lösung zum Übungstest (Lehrkraft)'),
  h2('M2  Notizblatt: Erwartungshorizont'),
  (() => {
    const w = [1150, 4400, 4088];
    return table(w, [new TableRow({ tableHeader: true, children: [
      cell('Schritt', w[0], { fill: RED, run: { bold: true, color: 'FFFFFF' } }), cell('Was wird gemacht?', w[1], { fill: RED, run: { bold: true, color: 'FFFFFF' } }),
      cell('Genaue Angaben, Tipps, Warum?', w[2], { fill: RED, run: { bold: true, color: 'FFFFFF' } })] }),
      ...SOL.map(([a, b], i) => new TableRow({ cantSplit: true, children: [
        cell([p([r(String(i + 1), { bold: true, color: RED })], { alignment: AlignmentType.CENTER, spacing: { after: 0 } })], w[0], { fill: SOFT }),
        cell(a, w[1]), cell(b, w[2])] }))]);
  })(),
  spacer(200),
  h2('Hinweise zur Bewertung'),
  bullet('Ein Arbeitsschritt zählt, wenn er inhaltlich vollständig ist. Die Zusammenfassung mehrerer Video-Schritte in einem Absatz ist erlaubt, solange nichts fehlt.'),
  bullet('Typische Fehler aus dem Video: „du“-Form und Ausrufe („Ab in den Ofen damit!“) übernommen, Wechsel ins Präteritum, Reihenfolge von Vorheizen und Kühlen vertauscht, Wartezeiten vergessen.'),
  bullet('Die Zutatenliste darf aus M1 abgeschrieben werden. Punkte gibt es nur, wenn sie vollständig und übersichtlich ist.'),
  bullet('Für den späteren Leistungsnachweis können Sie den Wortspeicher (M1) und das Beispiel im Notizblatt (M2) entfernen, um den Schwierigkeitsgrad zu erhöhen.'),
  bullet('Die ausformulierte Musterlösung steht in der Datei „Lehrkraft-Info.md“ im Ordner des Videos.'),
  new Paragraph({ heading: 'Heading2', pageBreakBefore: true, children: [r('Bewertungsraster (40 Punkte)')] }),
  ratingTable(),
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'Uebungstest_Vorgangsbeschreibung_Vanillekipferl.docx'), await Packer.toBuffer(docBase([s1], 'Übungstest Vorgangsbeschreibung')));
  fs.writeFileSync(path.join(OUT, 'Loesung_Uebungstest_Vanillekipferl.docx'), await Packer.toBuffer(docBase([s2()], 'Lösung Übungstest')));
  console.log('ok');
})();
