// Анимациялық бейнені кадрлап шығару: node tools/video/render.js [--preview | --poster]
// Нәтиже: media/enlik-kebek-video.mp4 (музыкамен), tools/video/timeline.json
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..");
const FPS = 25;
const preview = process.argv.includes("--preview");
const TYPES = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".woff2": "font/woff2", ".js": "text/javascript" };

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
      fs.createReadStream(p).pipe(rsp);
    });
    srv.listen(0, () => res(srv));
  });
}

(async () => {
  const srv = await serve();
  const port = srv.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${port}/tools/video/scene.html`);
  await page.waitForFunction(() => window.READY === true);
  const tl = await page.evaluate(() => ({ total: window.TOTAL, scenes: window.TIMELINE }));
  fs.writeFileSync(path.join(__dirname, "timeline.json"), JSON.stringify(tl, null, 2));
  console.log("Ұзақтығы:", tl.total.toFixed(1), "с");

  if (process.argv.includes("--poster")) {
    await page.evaluate((t) => window.render(t), 6.5);
    await page.screenshot({ path: path.join(ROOT, "media", "video-poster.jpg"), type: "jpeg", quality: 88 });
    await browser.close(); srv.close(); return;
  }
  if (preview) {
    const out = process.env.PREVIEW_DIR || path.join(__dirname, "preview");
    fs.mkdirSync(out, { recursive: true });
    for (const s of tl.scenes) {
      for (const f of [0.35, 0.75]) {
        const t = s.start + s.dur * f;
        await page.evaluate((t) => window.render(t), t);
        await page.screenshot({ path: path.join(out, `${s.id}_${Math.round(f * 100)}.jpg`), type: "jpeg", quality: 80 });
      }
    }
    await browser.close(); srv.close(); return;
  }

  const mediaDir = path.join(ROOT, "media");
  fs.mkdirSync(mediaDir, { recursive: true });
  const silent = path.join(__dirname, "video_silent.mp4");
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
  const N = Math.ceil(tl.total * FPS);
  for (let i = 0; i < N; i++) {
    await page.evaluate((t) => window.render(t), i / FPS);
    const buf = await page.screenshot({ type: "jpeg", quality: 90 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 250 === 0) console.log(`кадр ${i}/${N}`);
  }
  // постер
  await page.evaluate((t) => window.render(t), 6.5);
  await page.screenshot({ path: path.join(mediaDir, "video-poster.jpg"), type: "jpeg", quality: 88 });
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close(); srv.close();

  // музыка + біріктіру
  const music = path.join(__dirname, "music.wav");
  execFileSync("python3", [path.join(__dirname, "make_music.py"), path.join(__dirname, "timeline.json"), music], { stdio: "inherit" });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", music, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest",
    "-movflags", "+faststart", path.join(mediaDir, "enlik-kebek-video.mp4")], { stdio: "inherit" });
  console.log("Дайын: media/enlik-kebek-video.mp4");
})();
