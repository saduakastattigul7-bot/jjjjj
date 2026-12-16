// Бейнероликті кадрлап рендерлеу: node render.js [--preview t1,t2,...] [--out путь.mp4]
// scenes.html ішіндегі CSS анимацияларын әр кадрда тоқтатып, скриншот алып, ffmpeg-ке береді.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const FPS = 25;
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'narration.json'), 'utf8'));
const total = data.reduce((m, d) => Math.max(m, d.start + d.dur), 0);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'scenes.html'));
  await page.evaluate(d => window.build(d), data);
  await page.waitForTimeout(300);

  const preview = opt('--preview');
  if (preview) {
    const dir = opt('--dir', '.');
    for (const t of preview.split(',').map(Number)) {
      await page.evaluate(t => window.seek(t), t);
      await page.screenshot({ path: path.join(dir, `frame_${t}.png`) });
    }
    await browser.close();
    return;
  }

  const out = opt('--out', path.join(__dirname, 'video_silent.mp4'));
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'ignore', 'inherit'] });
  const frames = Math.round(total * FPS);
  for (let i = 0; i < frames; i++) {
    await page.evaluate(t => window.seek(t), i / FPS);
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 250 === 0) console.log(`кадр ${i}/${frames}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log('дайын:', out);
})();
