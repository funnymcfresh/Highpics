// Rendert das Video: node render.js <build-dir> [video|stills] [out]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

(async () => {
  const dir = process.argv[2], mode = process.argv[3] || 'video';
  const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('file://' + path.join(__dirname, "render.html"));
  await page.evaluate(async t => { await document.fonts.load('700 20px Inter'); await document.fonts.load('600 20px Inter'); await document.fonts.load('700 20px "DejaVu Serif"'); await window.assetsReady; setTimeline(t); }, tl);
  if (process.env.NOSUB) await page.evaluate(() => { window.NOSUB = true; });

  if (mode === 'stills') {
    const times = (process.argv[5] || '').split(',').filter(Boolean).map(Number);
    const pts = times.length ? times : tl.scenes.flatMap(s => s.lines.map(l => (l.start + l.end) / 2));
    for (const T of pts) {
      const url = await page.evaluate(([T]) => grab(T, .85), [T]);
      fs.writeFileSync(path.join(process.argv[4], `still_${T.toFixed(1).padStart(6, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    await browser.close(); return;
  }

  // Geräusche: Zeitpunkte kommen aus dem Renderer, gemischt wird in Python
  const ev = await page.evaluate(() => sfxEvents());
  fs.writeFileSync(path.join(dir, 'sfx.json'), JSON.stringify(ev));
  require('child_process').execFileSync('python3', [path.join(__dirname, 'build_sfx.py'), dir], { stdio: 'inherit' });
  if (mode === 'audio') { await browser.close(); return; }

  const FPS = 25, N = Math.ceil(tl.duration * FPS), out = process.argv[4];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-i', path.join(dir, 'mix.wav'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '128k', '-af', 'loudnorm=I=-16:TP=-1.5', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    const url = await page.evaluate(([T]) => grab(T, .93), [f / FPS]);
    const ok = ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'));
    if (!ok) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 500 === 0) console.log(`Frame ${f}/${N}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('fertig:', out);
})();
