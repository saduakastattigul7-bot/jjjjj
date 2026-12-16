"""Домбыраға ұқсас фондық саз (Karplus-Strong синтезі). Шығысы: music.wav"""
import numpy as np, wave, sys
SR = 44100
dur = float(sys.argv[1]) if len(sys.argv) > 1 else 150
rng = np.random.default_rng(7)
out = np.zeros(int(SR * (dur + 3)))

def pluck(freq, length=1.6, amp=0.5, bright=0.5):
    n = int(SR * length); p = int(SR / freq)
    buf = (rng.random(p) * 2 - 1) * amp
    # жұмсақ шабуыл үшін сүзгі
    buf = np.convolve(buf, np.ones(3) / 3, mode='same')
    y = np.zeros(n); decay = 0.996 - (1 - bright) * 0.004
    for i in range(n):
        y[i] = buf[i % p]
        buf[i % p] = decay * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return y

def note(midi):
    return 440 * 2 ** ((midi - 69) / 12)

cache = {}
def add(t, midi, amp, length=1.4):
    key = (midi, round(amp, 2), length)
    if key not in cache: cache[key] = pluck(note(midi), length, amp)
    s = int(t * SR); y = cache[key]
    e = min(len(out), s + len(y)); out[s:e] += y[:e - s]

# Ре минор пентатоника (D F G A C) - домбыраның екі ішегіне ұқсас: бас (тұрақты) + әуен
bpm = 84; beat = 60 / bpm
melody = [62, 65, 67, 69, 67, 65, 62, 60,  62, 65, 69, 72, 69, 67, 65, 67,
          69, 72, 74, 72, 69, 67, 65, 62,  60, 62, 65, 67, 65, 62, 60, 62]
t = 0.0; i = 0
while t < dur:
    bar = int(t / (beat * 4))
    drone = 50 if (bar % 4) != 3 else 48
    # қағыс: ұзын-қысқа-қысқа (домбыраның шертпе ырғағы)
    for k, (off, a) in enumerate([(0, .34), (beat * .5, .2), (beat * .75, .22)]):
        add(t + off, drone, a, 1.2)
        add(t + off + 0.012, drone + 7, a * .8, 1.2)
    m = melody[i % len(melody)]
    add(t + 0.02, m, 0.30, 1.6)
    if i % 2 == 1: add(t + beat * .5, melody[(i + 1) % len(melody)] , 0.18, 1.2)
    t += beat; i += 1

# жұмсақ реверб (қарапайым кешігулер)
rev = out.copy()
for d, g in [(0.031, .35), (0.047, .28), (0.083, .2), (0.131, .14)]:
    k = int(d * SR); rev[k:] += out[:-k] * g
out = rev[:int(SR * dur)]
# басы-аяғында біртіндеп өшу
fade = int(SR * 3)
out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
out = out / np.max(np.abs(out)) * 0.8
data = (out * 32767).astype(np.int16)
with wave.open('music.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())
print('music.wav', dur)
