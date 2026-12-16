"""Кадрлар + ElevenLabs дауысы + домбыра сазы -> ../../video/enlik-kebek.mp4"""
import json, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__))
frames = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'frames')
TL = json.load(open(os.path.join(here, 'timeline.json'), encoding='utf-8'))
total = TL[-1]['start'] + TL[-1]['dur']
out = os.path.abspath(os.path.join(here, '..', '..', 'video', 'enlik-kebek.mp4'))
os.makedirs(os.path.dirname(out), exist_ok=True)
cmd = ['ffmpeg', '-y', '-framerate', '25', '-i', os.path.join(frames, '%05d.jpg')]
for s in TL: cmd += ['-i', os.path.join(here, 'audio', s['id'] + '.mp3')]
cmd += ['-i', os.path.join(here, 'music.wav')]
f = []; n = len(TL)
for i, s in enumerate(TL):
    ms = int(s['voice_at'] * 1000)
    f.append(f'[{i+1}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={ms}|{ms},volume=1.0[v{i}]')
f.append(''.join(f'[v{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0:dropout_transition=0[voice]')
f.append(f'[{n+1}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.16,atrim=0:{total:.2f},afade=t=out:st={total-3:.2f}:d=3[mus]')
f.append('[voice]asplit=2[vo][sc]')
f.append('[mus][sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[duck]')
f.append('[vo][duck]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]')
cmd += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[aout]',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        '-c:a', 'aac', '-b:a', '160k', '-t', f'{total:.2f}', out]
subprocess.run(cmd, check=True)
print(out)
