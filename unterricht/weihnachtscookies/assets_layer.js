// Canva-Grafiken + Kamera + Geräuschliste. Wird nach dem Haupt-Script geladen
// und ersetzt die gezeichneten Objekte durch die illustrierten Assets.
const IMG = {};
const ASSETS = ['bowl', 'mixer', 'oven', 'tray', 'cookie', 'ball', 'burnt', 'mitt', 'tin', 'rack', 'egg', 'butter',
  'plate', 'spoon', 'chips', 'flour', 'oven_towel'];
let BG = null, NOW = 0;
window.assetsReady = Promise.all([...ASSETS.map(n => [n, 'assets/' + n + '.png']), ['bg', 'assets/kitchen_bg.jpg']]
  .map(([n, src]) => new Promise((res, rej) => { const i = new Image(); i.onload = () => { IMG[n] = i; res(); }; i.onerror = () => rej(new Error(src)); i.src = src; })))
  .then(() => {
    // Hintergrund einmal weichzeichnen (Tiefenschärfe), etwas größer für den Kameraschwenk
    BG = document.createElement('canvas'); BG.width = 1408; BG.height = 792;
    const b = BG.getContext('2d'); b.filter = 'blur(2.5px)'; b.drawImage(IMG.bg, -8, -8, 1424, 808); b.filter = 'none';
    b.fillStyle = 'rgba(250,243,232,.22)'; b.fillRect(0, 0, 1408, 792);
  });

// Bild zentriert bei (x,y), Breite w
function pic(n, x, y, w, o = {}) {
  const im = IMG[n], h = w * im.height / im.width;
  ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(o.sx || 1, o.sy || 1);
  if (o.alpha != null) ctx.globalAlpha *= o.alpha;
  ctx.drawImage(im, -w * (o.ax ?? .5), -h * (o.ay ?? .5), w, h); ctx.restore();
}

// Text mit heller Kontur, damit er auch vor der Küche lesbar bleibt
const _text = text;
text = function (s, x, y, size, color = C.ink, align = 'left', weight = 600, font = 'Inter') {
  if (color !== '#fff' && color !== '#ffffff') {
    ctx.save(); ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(4, size * .16); ctx.strokeStyle = 'rgba(255,250,242,.85)'; ctx.strokeText(s, x, y); ctx.restore();
  }
  _text(s, x, y, size, color, align, weight, font);
};

// ---------- Hintergrund: Canva-Küche mit Parallaxe und Schnee im Fenster ----------
let CAM = { x: 0, y: 0 };
background = function (t) {
  const ox = -64 + Math.sin(t * .045) * 26 - CAM.x * .25, oy = -40 + Math.cos(t * .037) * 8 - CAM.y * .25;
  ctx.drawImage(BG, ox, oy);
  ctx.save(); ctx.beginPath(); ctx.rect(ox + 345, oy, 720, 262); ctx.clip(); ctx.globalAlpha = .8;
  for (let i = 0; i < 46; i++) {
    const sx = ox + 345 + ((rand(i) * 720 + Math.sin(t * .7 + i) * 18) % 720 + 720) % 720;
    const sy = oy + ((rand(i + 50) * 280 + t * (22 + rand(i + 9) * 26)) % 290) - 10;
    circle(sx, sy, 1.6 + rand(i + 3) * 2.4); ctx.fillStyle = '#fff'; ctx.fill();
  }
  ctx.restore();
  // leichter Vignetten-Rand
  const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,35,15,.22)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
};

// ---------- Objekte ----------
cookie = function (x, y, r, bake = 0, flat = 1, seed = 1, dark = 0) {
  if (r <= .5) return;
  const R = r * lerp(.66, 1, flat) * (1 + .08 * bake), sy = lerp(1, .88, flat);
  shadow(x, y + R * .8 * sy, R * .92, R * .2, .2);
  const rot = rand(seed * 3.7) * 6.28, w = R * 2.12;
  const o = { rot: 0, sx: 1, sy };
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy); ctx.rotate(rot);
  if (dark) { ctx.drawImage(IMG.cookie, -w / 2, -w / 2, w, w); ctx.globalAlpha *= dark; ctx.drawImage(IMG.burnt, -w / 2, -w / 2, w, w); }
  else {
    if (bake < 1) ctx.drawImage(IMG.ball, -w / 2, -w / 2, w, w);
    if (bake > 0) { ctx.globalAlpha *= bake; ctx.drawImage(IMG.cookie, -w / 2, -w / 2, w, w); }
  }
  ctx.restore();
};

// Schüssel: Öffnung im Bild bei (508,135), Radien 500/128 (Bildpixel)
bowl = function (x, y, w, content = null) {
  const s = w / 1000, cy = y - w * .2;
  shadow(x, cy + 560 * s, w * .44, w * .05, .22);
  ctx.drawImage(IMG.bowl, x - 508 * s, cy - 135 * s, 1017 * s, 712 * s);
  if (content) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, cy + 14 * s, 455 * s, 100 * s, 0, 0, Math.PI * 2); ctx.clip();
    content();
    const g = ctx.createLinearGradient(0, cy - 90 * s, 0, cy + 40 * s); g.addColorStop(0, 'rgba(70,50,30,.28)'); g.addColorStop(1, 'rgba(70,50,30,0)');
    ctx.fillStyle = g; ctx.fillRect(x - w, cy - 120 * s, w * 2, 170 * s);
    ctx.restore();
  }
};

// Handmixer: (x,y) wie früher = Ansatz der Rührbesen; Spitzen bei y+141
mixer = function (x, y, on, t, s = 1) {
  const w = 250 * s, h = w * 912 / 685;
  const jx = on ? Math.sin(t * 93) * 2.6 * s : 0, jy = on ? Math.cos(t * 71) * 1.6 * s : 0, jr = on ? Math.sin(t * 57) * .018 : 0;
  ctx.save(); ctx.translate(x + jx, y + 141 * s + jy); ctx.rotate(jr);
  ctx.drawImage(IMG.mixer, -w * 125 / 685, -h * .99, w, h);
  if (on) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = t * 30 + i * 2.1; ctx.beginPath(); ctx.ellipse(0, -30 * s, (34 + i * 10) * s, 12 * s, 0, a, a + 1.4); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(59,42,30,.35)';
    for (let i = 0; i < 3; i++) { const r = (150 + i * 16 + (t * 70 % 16)) * s; ctx.beginPath(); ctx.arc(70 * s, -220 * s, r, -2.75, -2.35); ctx.stroke(); ctx.beginPath(); ctx.arc(70 * s, -220 * s, r, -.8, -.4); ctx.stroke(); }
  }
  ctx.restore();
};

// Löffel: Mulde mit Teig bei (553,207) im Bild, Stiel zeigt nach oben
spoon = function (x, y, rot = 0) {
  const s = .19;
  ctx.save(); ctx.translate(x, y); ctx.rotate(2.82 + (rot - .25) * .8);
  ctx.drawImage(IMG.spoon, -553 * s, -207 * s, 865 * s, 1000 * s); ctx.restore();
};

// Backblech (Innenfläche 72–810 × 66–612 von 880×681), leicht perspektivisch gestaucht
tray = function (x, y, w, h, paper = 1) {
  shadow(x + w / 2, y + h - 4, w * .5, 12, .2);
  ctx.drawImage(IMG.tray, x, y, w, h);
  if (paper < 1) {
    const ix = x + w * 72 / 880, iy = y + h * 66 / 681, iw = w * 738 / 880, ih = h * 546 / 681;
    ctx.fillStyle = '#7d858c'; ctx.fillRect(ix + iw * paper, iy, iw * (1 - paper), ih);
  }
};
rack = function (x, y, w, h) { shadow(x + w / 2, y + h + 4, w * .5, 10, .16); ctx.drawImage(IMG.rack, x, y, w, h); };
mitt = function (x, y, s, flip = 1) { pic('mitt', x, y, s * .95, { sx: flip, rot: .18 * flip }); };
egg = function (x, y, s, rot = 0) { pic('egg', x, y, s * 1.05 * 717 / 827, { rot }); };

// Backofen: Fenster im Bild 121–777 × 223–674 (843×920)
oven = function (x, y, w, h, temp, glow, inside) {
  const s = h / 920, iw = 843 * s, ix = x + (w - iw) / 2;
  shadow(ix + iw / 2, y + h - 6, iw * .5, 12, .22);
  ctx.drawImage(IMG.oven, ix, y, iw, h);
  const wx = ix + 107 * s, wy = y + 336 * s, ww = 627 * s, wh = 360 * s;
  ctx.save(); rr(wx, wy, ww, wh, 16 * s); ctx.clip();
  ctx.fillStyle = `rgba(45,32,25,${.8 * (1 - glow)})`; ctx.fillRect(wx, wy, ww, wh);
  if (glow > 0) { const g = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 5, wx + ww / 2, wy + wh / 2, ww * .7); g.addColorStop(0, `rgba(255,190,90,${.25 * glow * (1 + .15 * Math.sin(NOW * 5))})`); g.addColorStop(1, 'rgba(255,120,30,0)'); ctx.fillStyle = g; ctx.fillRect(wx, wy, ww, wh); }
  if (inside) inside(wx, wy, ww, wh);
  ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + ww * .3, wy); ctx.lineTo(wx + ww * .12, wy + wh); ctx.lineTo(wx, wy + wh); ctx.fill();
  ctx.restore();
  // Geschirrtuch wieder über das Fenster legen
  ctx.drawImage(IMG.oven_towel, ix + 600 * s, y + 200 * s, 200 * s, 300 * s);
  // Digitalanzeige über der Uhr im Bedienfeld
  rr(ix + iw / 2 - 78, y + 48 * s, 156, 44, 10); ctx.fillStyle = '#1e2328'; ctx.fill(); ctx.strokeStyle = '#c9b89a'; ctx.lineWidth = 2; ctx.stroke();
  _text(temp, ix + iw / 2, y + 48 * s + 23, 26, '#ff9a3c', 'center', 700, 'JetBrains Mono');
};

// Fallende Zutat mit Stretch beim Fallen und Squash beim Aufprall + Spritzer
drop = function (t, t0, x, y0, y1, drawFn, label) {
  const p = prog(t, t0, t0 + .8);
  if (p > 0 && p < 1) {
    const y = lerp(y0, y1, p * p), a = 1 - prog(p, .85, 1);
    const sq = p > .82 ? 1 - Math.sin(prog(p, .82, 1) * Math.PI) * .3 : 1 + p * .12;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(1 / Math.sqrt(sq), sq); ctx.translate(-x, -y); drawFn(x, y); ctx.restore();
    if (label) { ctx.save(); ctx.globalAlpha *= a; text(label, x + 64, y, 26, C.soft, 'left', 700); ctx.restore(); }
  }
  splash(t, t0 + .75, x, y1);
};
function splash(t, t0, x, y, col = '#efd9a6') {
  const p = prog(t, t0, t0 + .55); if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - p;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * .8 / 6), d = 18 + p * 55;
    circle(x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d - 30 * p + 60 * p * p, 5 * (1 - p) + 2); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}

// ---------- Szenen, die von den Assets profitieren ----------
const _listScene = listScene;
const ICONS = {
  ingredients: [['butter', 0, 120], ['egg', 4, 62], ['flour', 5, 95], ['chips', 9, 120]],
  tools: [['bowl', 1, 130], ['mixer', 2, 66], ['spoon', 3, 84], ['tray', 4, 112], ['mitt', 5, 58], ['rack', 6, 108]],
};
listScene = function (sc, t, title, items, icon) {
  _listScene(sc, t, title, items, icon);
  const ic = ICONS[sc.kind]; if (!ic) return;
  const gap = (W - 260) / ic.length;
  ic.forEach(([n, idx, w], k) => {
    const it = items[idx] || items[items.length - 1];
    const t0 = L(sc, it[2]) + (icon ? idx * .9 : 0);
    const p = easeBack(prog(t, t0, t0 + .5)); if (p <= 0) return;
    const x = 130 + gap * (k + .5), y = 548 + Math.sin(t * 2.2 + k) * 2;
    pic(n, x, y, w * p, { rot: Math.sin(t * 1.6 + k * 1.3) * .04 });
  });
};

S.intro = (sc, t) => {
  const t1 = L(sc, 1), t2 = L(sc, 2);
  if (t < t1 - .2) {
    const p = easeBack(prog(t, L(sc, 0), L(sc, 0) + .45)), out = prog(t, 3.2, 3.7);
    if (p > 0 && out < 1) { ctx.save(); ctx.globalAlpha = 1 - out; ctx.translate(W / 2, 300); ctx.rotate((1 - p) * -.6); ctx.scale(p * (1 + out * .3), p * (1 + out * .3)); stopSign(0, 0, 130); ctx.restore(); }
  }
  const a = easeOut(prog(t, 3.4, 4.4));
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a;
    rr(W / 2 - 400, 72 - (1 - a) * 30, 800, 222, 30); ctx.fillStyle = 'rgba(255,250,242,.9)'; ctx.fill(); ctx.strokeStyle = '#e0cdb0'; ctx.lineWidth = 2; ctx.stroke();
    text('Winterbackstube', W / 2, 112, 30, C.soft, 'center', 600);
    text('Weihnachtscookies', W / 2, 186, 80, C.ink, 'center', 700, 'DejaVu Serif');
    text('Schoko · Zimt', W / 2, 256, 34, C.red, 'center', 700);
    ctx.restore();
    const pp = easeBack(prog(t, 3.9, 4.5));
    if (pp > 0) { shadow(W / 2, 600, 250 * pp, 22, .2); pic('plate', W / 2, 480, 470 * pp, { rot: Math.sin(t * 1.3) * .015 }); }
    [[-360, 520, 64, 4.6], [360, 525, 64, 4.9], [-250, 590, 46, 5.2], [255, 595, 46, 5.5]].forEach(([dx, y, r, t0], i) => {
      const q = easeBack(prog(t, t0, t0 + .5)); if (q > 0) cookie(W / 2 + dx, y - (1 - q) * 120 + Math.sin(t * 2 + i) * 3, r * q, 1, 1, i + 2);
    });
  }
  const c = easeOut(prog(t, t1 + .2, t1 + .8)) * (1 - prog(t, t2 - .3, t2 + .2));
  if (c > 0) { ctx.save(); ctx.globalAlpha = c;
    [['außen crunchy', 200, 360], ['innen soft', 1080, 360]].forEach(([s, x, y], i) => { const k = easeBack(prog(t, t1 + .2 + i * .25, t1 + .7 + i * .25)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rr(-120, -28, 240, 56, 28); ctx.fillStyle = C.cardBg; ctx.fill(); ctx.strokeStyle = '#e0cdb0'; ctx.lineWidth = 2; ctx.stroke(); text(s, 0, 1, 28, C.ink, 'center', 700); ctx.restore(); });
    rr(W / 2 - 110, 318, 220, 50, 25); ctx.fillStyle = C.green; ctx.fill(); text('⏱ 30 Minuten', W / 2, 344, 26, '#fff', 'center', 700);
    ctx.restore(); }
  if (t > t2) for (let i = 0; i < 6; i++) { const p = easeOut(prog(t, t2 + i * .25, t2 + 1 + i * .25)); if (p) star(150 + i * 196, 340 + (i % 2) * 70, 16 * p, t + i); }
  floatHearts(t, t2 + 2.5, 1090, 470, 7);
};

S.outro = (sc, t) => {
  const t1 = L(sc, 1);
  if (t < t1 - .2) {
    const a = easeOut(prog(t, 0, .7));
    ctx.save(); ctx.globalAlpha = a;
    shadow(470, 560, 240, 18, .22);
    pic('tin', 470, 430, 500 * (.85 + .15 * easeBack(prog(t, 0, .6))));
    // Cookies hüpfen aus der Dose und sind weg
    const t0 = 3.5, span = Math.max(1, t1 - 4.2);
    for (let i = 0; i < 9; i++) {
      const s0 = t0 + i * span / 9, p = prog(t, s0, s0 + .9); if (p <= 0 || p >= 1) continue;
      const dir = i % 2 ? 1 : -1, x = 520 + dir * p * (180 + rand(i) * 120), y = 380 - Math.sin(p * Math.PI) * 220 + p * 60;
      ctx.save(); ctx.globalAlpha *= 1 - prog(p, .7, 1); cookie(x, y, 34, 1, 1, i + 2); ctx.restore();
    }
    const day = t < 3.5 ? '1 Woche?' : (t < (3.5 + t1) / 2 ? 'Tag 1' : 'Tag 2');
    const k = easeBack(prog(t, .4, .9)); let f = 1;
    [3.5, (3.5 + t1) / 2].forEach(tc => { const d = Math.abs(t - tc); if (d < .18) f = Math.min(f, d / .18); });
    ctx.save(); ctx.translate(945, 345); ctx.scale(k, k * lerp(.05, 1, f));
    rr(-115, -95, 230, 190, 18); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#d9cbb6'; ctx.lineWidth = 3; ctx.stroke();
    rr(-115, -95, 230, 54, { upperLeft: 18, upperRight: 18, lowerLeft: 0, lowerRight: 0 }); ctx.fillStyle = C.red; ctx.fill();
    text('Haltbarkeit', 0, -67, 24, '#fff', 'center', 800);
    text(day, 0, 25, 40, C.ink, 'center', 800);
    ctx.restore();
    ctx.restore();
  } else {
    const a = easeOut(prog(t, t1 - .2, t1 + .8));
    ctx.save(); ctx.globalAlpha = a;
    rr(W / 2 - 420, 100, 840, 200, 30); ctx.fillStyle = 'rgba(255,250,242,.9)'; ctx.fill(); ctx.strokeStyle = '#e0cdb0'; ctx.lineWidth = 2; ctx.stroke();
    text('Frohe Weihnachten!', W / 2, 172, 74, C.red, 'center', 700, 'DejaVu Serif');
    text('Viel Spaß beim Nachbacken', W / 2, 250, 34, C.ink, 'center', 600);
    const pp = easeBack(prog(t, t1, t1 + .6));
    shadow(W / 2, 610, 250, 22, .2); pic('plate', W / 2, 490, 480 * pp, { rot: Math.sin(t * 1.2) * .015 });
    for (let i = 0; i < 6; i++) star(150 + i * 196, 360 + (i % 2) * 60, 14 * (1 + .2 * Math.sin(t * 3 + i)), t + i);
    ctx.restore();
    floatHearts(t, t1 + 1, 1080, 520, 8); floatHearts(t, t1 + 2.2, 200, 520, 6);
  }
};

// Schokotropfen: Häufchen kippt über der Schüssel
const _choc = S.choc;
S.choc = (sc, t) => {
  const k = easeOut(prog(t, 0, .5)) * (1 - prog(t, 2.3, 2.8));
  if (k > 0) pic('chips', 450 + 40, 70 - (1 - k) * 160, 190, { rot: -.55 * easeOut(prog(t, .3, .8)), alpha: k });
  _choc(sc, t);
};
// ---------- Kamera, Übergänge, Hauptfunktion ----------
const FOCUS = { oven: [380, 300], cream: [450, 330], egg: [450, 330], flour: [460, 320], choc: [450, 330], portion: [440, 380], bake: [400, 300], cool: [470, 360] };
const SHAKES = { intro: sc => [L(sc, 0)], egg: () => [1.0], flour: sc => [L(sc, 2)], bake: sc => [L(sc, 1) + 3] };
window.drawFrame = (T) => {
  NOW = T;
  const scenes = TL.scenes; let i = scenes.findIndex(s => T >= s.start && T < s.end); if (i < 0) i = scenes.length - 1;
  const sc = scenes[i], lt = T - sc.start, dur = sc.end - sc.start;
  const inP = easeOut(prog(lt, 0, .5)), outP = ease(prog(lt, dur - .4, dur));
  const first = i === 0, last = i === scenes.length - 1;
  let sh = 0; (SHAKES[sc.kind] ? SHAKES[sc.kind](sc) : []).forEach(t0 => { if (lt > t0) sh += 10 * Math.exp(-(lt - t0) * 7); });
  CAM = { x: (first ? 0 : (1 - inP) * 150) - (last ? 0 : outP * 150), y: 0 };
  background(T);
  const [fx, fy] = FOCUS[sc.kind] || [W / 2, 360];
  const z = 1 + .045 * ease(prog(lt, .3, dur)) + (first ? 0 : (1 - inP) * .06);
  ctx.save();
  ctx.translate(CAM.x + Math.sin(lt * 61) * sh, Math.cos(lt * 47) * sh);
  ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy);
  ctx.globalAlpha = Math.min(first ? 1 : clamp(inP * 1.6), last ? 1 : 1 - outP);
  S[sc.kind](sc, lt, dur);
  ctx.restore();
  cards(sc, lt);
  stepBadge(sc.step, easeOut(prog(lt, 0, .6)));
  if (sc.kind !== 'ingredients' && sc.kind !== 'tools') handle();
  if (!window.NOSUB) subtitle(sc, lt);
  if (first && lt < .6) { ctx.fillStyle = `rgba(0,0,0,${1 - lt / .6})`; ctx.fillRect(0, 0, W, H); }
  if (last && lt > dur - 1) { ctx.fillStyle = `rgba(0,0,0,${prog(lt, dur - 1, dur)})`; ctx.fillRect(0, 0, W, H); }
};

// ---------- Geräusche (Zeit, Datei, Lautstärke, Dauer für Schleifen) ----------
window.sfxEvents = () => {
  const ev = [], add = (t, n, g = .4, d = 0) => ev.push([+t.toFixed(3), n, g, d]);
  TL.scenes.forEach((sc, k) => {
    const s0 = sc.start, Ls = i => s0 + L(sc, i);
    if (k > 0) add(s0, 'whoosh', .22);
    (sc.cards || []).forEach(([, li], i) => add(Ls(li) + i * .18 + .12, 'pop', .3));
    switch (sc.kind) {
      case 'intro': add(Ls(0), 'whoosh', .45); add(s0 + 3.5, 'sparkle', .35);
        [3.95, 4.6, 4.9, 5.2, 5.5].forEach(t => add(s0 + t + .3, 'pop', .2)); add(Ls(2), 'sparkle', .25); break;
      case 'ingredients': case 'tools':
        sc.list.forEach(([, , li], i) => add(Ls(li) + (sc.kind === 'tools' ? i * .9 : 0) + .05, 'pop', .28)); break;
      case 'oven': add(Ls(1) + 3.5, 'whoosh', .15); add(Ls(1) + 5.6, 'sparkle', .25); break;
      case 'cream': [.8, 1.6, 2.4, 3.2].forEach(t => add(s0 + t + .75, 'pop', .3));
        add(Ls(1) + 1, 'mixer', .3, Ls(2) - Ls(1)); add(Ls(2) + .1, 'sparkle', .22); break;
      case 'egg': add(s0 + .85, 'egg', .9); add(s0 + 2.1, 'mixer', .3, 1.5); break;
      case 'flour': [.1, .7, 1.3, 1.9].forEach(t => add(Ls(1) + t + .75, 'pop', .28));
        add(Ls(1) + 3.4, 'mixer', .3, Ls(2) + .2 - (Ls(1) + 3.4)); add(Ls(2), 'whoosh', .5); add(Ls(3) + .1, 'pop', .3); break;
      case 'choc': add(s0 + .55, 'chips', .5); add(s0 + 4.6, 'whoosh', .12); break;
      case 'portion': { const t1 = L(sc, 1); for (let i = 0; i < 12; i++) add(s0 + .9 + i * (t1 - .6) / 12 + .25, 'pop', .13);
        add(Ls(2) - 2.4, 'sparkle', .3); break; }
      case 'bake': add(s0 + .2, 'whoosh', .25); add(Ls(1) + 3, 'ding', .55); break;
      case 'cool': add(s0 + .3, 'whoosh', .25); add(Ls(1), 'sparkle', .25); break;
      case 'outro': add(s0 + 3.6, 'pop', .2); add(Ls(1), 'sparkle', .5); break;
    }
  });
  return ev.sort((a, b) => a[0] - b[0]);
};
