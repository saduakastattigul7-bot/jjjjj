"""Build the lesson video: padded narration + envelope -> frames (Playwright) -> mp4.
usage: python3 build_video.py <tts_dir> <out.mp4> [--preview]"""
import json, os, struct, subprocess, sys

here = os.path.dirname(os.path.abspath(__file__))
tts, out = sys.argv[1], sys.argv[2]
preview = '--preview' in sys.argv
FPS, LEAD, GAP, END = 25, 0.6, 0.8, 9.0

items = json.load(open(os.path.join(here, 'narration.json'), encoding='utf-8'))
voiced = [it for it in items if os.path.exists(os.path.join(tts, it['id'] + '.mp3'))]
dur = lambda p: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
durs = [dur(os.path.join(tts, it['id'] + '.mp3')) for it in voiced]
starts, t = [], LEAD
for d in durs:
    starts.append(round(t, 3)); t += d + GAP
starts.append(round(t, 3)); durs.append(END)          # silent closing scene
total = t + END

# narration track with gaps, plus a soft two-note chime at the closing scene
inputs, filt = [], []
for k, it in enumerate(voiced):
    inputs += ['-i', os.path.join(tts, it['id'] + '.mp3')]
    filt.append(f'[{k}:a]aresample=44100,aformat=channel_layouts=mono,adelay={int(starts[k]*1000)}[a{k}]')
n = len(voiced)
cs = int(starts[-1] * 1000)
inputs += ['-f', 'lavfi', '-i', 'sine=f=880:d=1.6', '-f', 'lavfi', '-i', 'sine=f=1318.5:d=1.8']
filt.append(f'[{n}:a]volume=0.18,afade=t=out:st=0.1:d=1.5,adelay={cs+300}[c1]')
filt.append(f'[{n+1}:a]volume=0.14,afade=t=out:st=0.1:d=1.7,adelay={cs+700}[c2]')
filt.append(''.join(f'[a{k}]' for k in range(n)) + f'[c1][c2]amix=inputs={n+2}:normalize=0,apad,atrim=0:{total:.2f}[mix]')
wav = os.path.join(tts, 'track.wav')
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', ';'.join(filt), '-map', '[mix]', '-ac', '1', wav])

raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', wav, '-f', 's16le', '-ac', '1', '-ar', '8000', '-'])
s = struct.unpack('<%dh' % (len(raw) // 2), raw)
step = 8000 // FPS
env = [(sum(x * x for x in s[k:k + step]) / step) ** .5 for k in range(0, len(s), step)]
m = max(env)
env = [round(min(1, e / (m * .55)), 2) for e in env]
data = {'starts': starts, 'durs': durs, 'env': env, 'texts': [it['text'] for it in voiced]}

js = r"""
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const [,, html, data, total, fps, out, scale, only] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +scale });
  await p.addInitScript(`window.DATA=${require('fs').readFileSync(data,'utf8')}`);
  await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready);
  if (only) { for (const t of only.split(',')) { await p.evaluate(x => frame(x), +t); await p.screenshot({ path: out.replace('.png', `_${t}.png`) }); } await b.close(); return; }
  const ff = spawn('ffmpeg', ['-y','-v','error','-f','image2pipe','-framerate',fps,'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium', out]);
  const N = Math.ceil(+total * +fps);
  for (let i = 0; i < N; i++) {
    await p.evaluate(x => frame(x), i / +fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 250 === 0) console.log('frame', i, '/', N);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
})();
"""
dj = os.path.join(tts, 'data.json'); json.dump(data, open(dj, 'w', encoding='utf-8'), ensure_ascii=False)
rj = os.path.join(tts, 'render.js'); open(rj, 'w').write(js)
html = os.path.join(here, 'video.html')
env_ = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g']).decode().strip())
if preview:
    times = ','.join(str(round(a + min(d - .5, 6), 2)) for a, d in zip(starts, durs))
    subprocess.check_call(['node', rj, html, dj, str(total), str(FPS), out, '1', times], env=env_)
    print(times); sys.exit()
silent = os.path.join(tts, 'silent.mp4')
subprocess.check_call(['node', rj, html, dj, str(total), str(FPS), silent, '1.5'], env=env_)
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out])
# poster frame for the page
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-ss', str(starts[0] + 5), '-i', out, '-frames:v', '1', '-vf', 'scale=1280:-1', '-q:v', '4', out.replace('.mp4', '_poster.jpg')])
print('done', round(total, 1), 's')
