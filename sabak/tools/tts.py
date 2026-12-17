# -*- coding: utf-8 -*-
"""ElevenLabs арқылы робот дауысын жасау, кесу, деңгейін теңестіру және
ауыз қозғалысына арналған амплитуда конвертін есептеу.
Нәтиже: site/audio/*.mp3 және site/clips.js
"""
import json, os, subprocess, sys, concurrent.futures as cf, urllib.request
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from script import CLIPS

ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "tools", "tts_raw")
OUT = os.path.join(ROOT, "site", "audio")
os.makedirs(RAW, exist_ok=True); os.makedirs(OUT, exist_ok=True)

VOICE = os.environ.get("VOICE", "jBpfuIE2acCO8z3wKNLl")  # анимациялық (мультфильм) дауыс
MODEL = "eleven_v3"
FPS = 25


def tts(cid, text):
    path = os.path.join(RAW, cid + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 2000:
        return path
    body = json.dumps({"text": text, "model_id": MODEL, "language_code": "kk",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
    for attempt in range(12):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = r.read()
            open(path, "wb").write(data)
            return path
        except Exception as e:  # noqa
            print("retry", cid, e, file=sys.stderr); __import__("time").sleep(3 + attempt * 2)
    raise RuntimeError("TTS failed: " + cid)


def process(cid):
    src = os.path.join(RAW, cid + ".mp3")
    dst = os.path.join(OUT, cid + ".mp3")
    sr = 44100
    pcm = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         check=True, capture_output=True, timeout=60).stdout
    x = np.frombuffer(pcm, dtype=np.float32).copy()
    # тыныштықты кесу (басы мен соңы)
    win = int(sr * 0.02)
    n = len(x) // win
    lv = np.array([np.sqrt(np.mean(x[i*win:(i+1)*win] ** 2) + 1e-12) for i in range(n)])
    thr = max(lv.max() * 0.03, 1e-4)
    idx = np.where(lv > thr)[0]
    a = max(0, idx[0] * win - int(sr * 0.04)); b = min(len(x), (idx[-1] + 1) * win + int(sr * 0.10))
    x = x[a:b]
    # сөйлеу деңгейін теңестіру (RMS -18 dBFS), шыңын шектеу
    voiced = np.concatenate([x[i*win:(i+1)*win] for i in range(len(x)//win) if np.sqrt(np.mean(x[i*win:(i+1)*win]**2)) > thr] or [x])
    g = 10 ** (-18 / 20) / (np.sqrt(np.mean(voiced ** 2)) + 1e-9)
    x = x * g
    pk = np.abs(x).max()
    if pk > 0.89:
        x = np.tanh(x / 0.89) * 0.89
    x = np.concatenate([np.zeros(int(sr * 0.06), np.float32), x.astype(np.float32), np.zeros(int(sr * 0.08), np.float32)])
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "128k", dst], input=x.tobytes(), check=True, timeout=60)
    pcm = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", dst, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                         check=True, capture_output=True, timeout=60).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    dur = len(x) / 16000
    hop = 16000 // FPS
    n = int(np.ceil(len(x) / hop))
    rms = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2) + 1e-12) for i in range(n)])
    ref = np.percentile(rms, 92) or 1
    env = np.clip(rms / ref, 0, 1)
    env = np.where(env < 0.12, 0, env)
    q = "".join(str(int(round(v * 9))) for v in env)
    return dur, q


def main():
    with cf.ThreadPoolExecutor(2) as ex:
        futs = {ex.submit(tts, cid, say or text): cid for cid, text, say in CLIPS}
        for f in cf.as_completed(futs):
            f.result()
    data = {}
    total = 0
    for cid, text, say in CLIPS:
        dur, env = process(cid)
        chars = len(say or text)
        data[cid] = {"t": text, "d": round(dur, 3), "e": env}
        total += dur
        print(f"{cid:5s} {dur:6.2f}s  {chars/dur:5.1f} ch/s  {text[:50]}")
    print("TOTAL speech", round(total, 1), "s")
    with open(os.path.join(ROOT, "site", "clips.js"), "w", encoding="utf-8") as f:
        f.write("window.CLIPS=" + json.dumps(data, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    main()
