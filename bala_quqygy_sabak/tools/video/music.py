"""Бейнеролик үшін жұмсақ фондық әуен (синтез): python3 music.py out.wav [ұзақтығы_сек]"""
import sys, wave
import numpy as np

SR = 44100
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 94
n = int(SR * dur)
t = np.arange(n) / SR
out = np.zeros((n, 2))

def hz(m): return 440 * 2 ** ((m - 69) / 12)

bpm = 76
beat = 60 / bpm
bar = beat * 4
# C – Am – F – G (жайлы, шуақты)
chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
bass = [36, 33, 29, 31]

def env(length, a, r):
    e = np.ones(length)
    ai, ri = int(a * SR), int(r * SR)
    e[:ai] = np.linspace(0, 1, ai)
    e[-ri:] *= np.linspace(1, 0, ri)
    return e

i = 0
while i * bar < dur:
    c = chords[i % 4]
    s0 = int(i * bar * SR); L = min(int((bar + 0.6) * SR), n - s0)
    if L <= 0: break
    tt = np.arange(L) / SR
    pad = sum(np.sin(2 * np.pi * hz(m) * tt) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * tt) for m in c)
    pad *= env(L, 0.8, 0.9) * 0.05
    b = np.sin(2 * np.pi * hz(bass[i % 4]) * tt) * env(L, 0.05, 0.8) * 0.09
    out[s0:s0 + L, 0] += pad + b
    out[s0:s0 + L, 1] += pad * 0.9 + b
    # арпеджио (домбыра тәрізді шертпе)
    notes = [c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[2] + 12]
    for k, m in enumerate(notes):
        p0 = s0 + int(k * beat / 2 * SR); PL = min(int(1.2 * SR), n - p0)
        if PL <= 0: continue
        pt = np.arange(PL) / SR
        pl = (np.sin(2 * np.pi * hz(m) * pt) + 0.25 * np.sin(2 * np.pi * hz(m) * 3 * pt)) * np.exp(-pt * 5) * 0.06
        pan = 0.35 + 0.3 * (k % 2)
        out[p0:p0 + PL, 0] += pl * (1 - pan) * 1.4
        out[p0:p0 + PL, 1] += pl * pan * 1.4
    i += 1

# қарапайым жаңғырық
d = int(0.32 * SR)
for _ in range(3):
    out[d:] += out[:-d] * 0.28
fade = int(2.5 * SR)
out[:fade] *= np.linspace(0, 1, fade)[:, None]
out[-fade:] *= np.linspace(1, 0, fade)[:, None]
out /= np.max(np.abs(out)) / 0.6
pcm = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', sys.argv[1])
