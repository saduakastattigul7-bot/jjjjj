"""Бейнеге жұмсақ домбыра тектес фон әуенін синтездейді (авторлық құқықсыз, өзіміз жасаймыз).
Қолданылуы: python3 make_music.py timeline.json music.wav
"""
import json, sys, wave
import numpy as np

SR = 44100
tl = json.load(open(sys.argv[1]))
total = tl["total"] + 0.5
N = int(total * SR)
out = np.zeros(N)
rng = np.random.default_rng(7)

_cache = {}
def pluck(freq, dur, amp):
    key = (round(freq, 2), dur)
    if key not in _cache:
        _cache[key] = _pluck(freq, dur)
    return _cache[key] * amp

def _pluck(freq, dur):
    """Karplus-Strong: шертпелі ішекті аспап дыбысы."""
    n = int(dur * SR); p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p)
    y = np.empty(n)
    for i in range(n):
        y[i] = buf[i % p]
        buf[i % p] = 0.497 * (buf[i % p] + buf[(i + 1) % p])
    env = np.minimum(1, np.arange(n) / (0.004 * SR))
    return y * env

def pad(freqs, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) for f in freqs)
    env = np.minimum(1, t / 2.0) * np.minimum(1, (dur - t) / 2.0)
    return y * env * amp / len(freqs)

def add(sig, at):
    i = int(at * SR)
    if i >= N: return
    j = min(N, i + len(sig)); out[i:j] += sig[: j - i]

note = lambda m: 440 * 2 ** ((m - 69) / 12)
# Ре дорий ладындағы қарапайым әуен үлгілері (MIDI нөмірлері)
bright = [62, 65, 67, 69, 67, 65, 64, 62]
dark = [57, 60, 62, 60, 58, 57, 55, 57]
mood = {"title": "b", "shakarim": "b", "meet": "b", "escape": "d", "verdict": "d", "stars": "d", "novelty": "b", "today": "b"}
beat = 60 / 84
for sc in tl["scenes"]:
    seq = bright if mood.get(sc["id"], "b") == "b" else dark
    root = 50 if seq is bright else 45
    t = sc["start"]; k = 0
    add(pad([note(root), note(root + 7), note(root + 12)], sc["dur"] + 1.0, 0.05), sc["start"])
    while t < sc["start"] + sc["dur"] - 0.3:
        # домбыра қағысы: ұзын-қысқа-қысқа
        for frac, a in ((0, 0.22), (0.5, 0.12), (0.75, 0.12)):
            tt = t + frac * beat
            add(pluck(note(root), 1.2, a * 0.6), tt)
            add(pluck(note(root + 7), 1.2, a * 0.45), tt + 0.008)
        if k % 2 == 0:
            add(pluck(note(seq[(k // 2) % len(seq)] + 12), 1.6, 0.16), t)
        t += beat; k += 1

out = np.tanh(out * 1.4)
out = out / (np.max(np.abs(out)) + 1e-9) * 0.42
fade = int(2.5 * SR); out[-fade:] *= np.linspace(1, 0, fade)
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("Әуен дайын:", sys.argv[2], f"{total:.1f} с")
