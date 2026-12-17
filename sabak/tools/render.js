// Рендер бейнесі: node render.js <outdir> <worker> <nworkers> [fps] [dsf]
// Әр жұмысшы өз кадр аралығын JPEG ретінде ffmpeg-ке береді → seg_<w>.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const out = process.argv[2], w = +process.argv[3], nw = +process.argv[4];
  const fps = +(process.argv[5] || 25), dsf = +(process.argv[6] || 1.5);
  const lim = process.argv[7] ? +process.argv[7] : 0;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: dsf });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../site/index.html') + '?rec=1');
  await p.evaluate(() => document.fonts.ready);
  const tl = await p.evaluate(() => window.__timeline());
  const N = lim || Math.round(tl.total * fps);
  const per = Math.ceil(N / nw), f0 = w * per, f1 = Math.min(N, f0 + per);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(fps), `${out}/seg_${w}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  // алдыңғы күйді дұрыс құру үшін бастапқы уақытқа дейін «жүгіртеміз»
  if (f0 > 0) await p.evaluate(t => window.renderAt(t), Math.max(0, f0 / fps - 0.04));
  for (let f = f0; f < f1; f++) {
    await p.evaluate(t => window.renderAt(t), f / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 500 === 0) console.log(`w${w} ${f - f0}/${f1 - f0} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  console.log(`w${w} done ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s errors:${JSON.stringify(errs)}`);
  await b.close();
})();
