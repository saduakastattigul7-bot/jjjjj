"""Дыбыс жолы: робот сөздері уақыт белгілері бойынша + беттің жұмсақ сыбдыры.
python3 mix.py <timeline.json> <out.wav>"""
import json, subprocess, sys, re
import numpy as np

SR = 48000
ROOT = __file__.rsplit('/', 2)[0]


def dec(p):
    r = subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                       capture_output=True, check=True, timeout=60)
    return np.frombuffer(r.stdout, np.float32)


def swish(n_sec=0.55, seed=1):
    rng = np.random.default_rng(seed)
    n = int(SR * n_sec)
    x = rng.standard_normal(n).astype(np.float32)
    # төмен жиілікті сүзгі (қарапайым бір полюсті) → қағаз сыбдыры
    y = np.empty_like(x); a = 0.86; s = 0.0
    for i in range(n):
        s = a * s + (1 - a) * x[i]; y[i] = s
    y = y - np.convolve(y, np.ones(40) / 40, 'same')  # гул жоқ
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * np.clip(t * 1.25, 0, 1)) ** 2 * (1 - t) ** .5
    y *= env
    return (y / np.abs(y).max() * 0.06).astype(np.float32)


def main():
    tl = json.load(open(sys.argv[1]))
    total = tl['total'] + 0.6
    out = np.zeros(int(SR * total) + SR, np.float32)
    clips = {}
    js = open(f'{ROOT}/site/clips.js', encoding='utf8').read()
    prev_end = 0
    for s in tl['says']:
        a = dec(f"{ROOT}/site/audio/{s['id']}.mp3")
        i = int(round(s['t'] * SR))
        out[i:i + len(a)] += a
        if s['t'] < prev_end - 0.01:
            print('OVERLAP', s['id'], s['t'], prev_end)
        prev_end = s['t'] + len(a) / SR
    sw = swish()
    for k, f in enumerate(tl['flips']):
        i = int(round((f + 0.15) * SR))
        out[i:i + len(sw)] += sw
    out = out[:int(SR * tl['total'])]
    # жұмсақ шек
    out = np.tanh(out * 1.05) / np.tanh(1.05)
    fade = int(SR * 1.0); out[-fade:] *= np.linspace(1, 0, fade)
    pk = np.abs(out).max()
    print('peak', pk, 'rms dB', 20 * np.log10(np.sqrt((out ** 2).mean()) + 1e-9))
    st = np.stack([out, out], 1)
    pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
    import wave
    w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
    print('wrote', len(out) / SR, 's')


main()
