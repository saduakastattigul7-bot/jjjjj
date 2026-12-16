"""ElevenLabs арқылы қазақша дауыс қосу (несие толтырылғаннан кейін іске қосыңыз).

    export ELEVENLABS_API_KEY=...          # (Claude Code бұлтында прокси өзі қояды)
    python3 voice_elevenlabs.py [VOICE_ID]

Әр сахнаның мәтінін eleven_v3 моделімен (language_code="kk") дыбыстап,
сахна басталған уақытқа қойып, фондық әуенмен араластырады да,
../../assets/video/bala_quqygy.mp4 файлын қайта жинайды.
"""
import json, os, subprocess, sys, urllib.request, pathlib

HERE = pathlib.Path(__file__).parent
VOICE = sys.argv[1] if len(sys.argv) > 1 else "XrExE9yKIg1WjnnlVkGX"  # әйел дауысы (Matilda); қалауыңызша ауыстырыңыз
KEY = os.environ.get("ELEVENLABS_API_KEY", "proxy")
data = json.loads((HERE / "narration.json").read_text(encoding="utf-8"))
tmp = HERE / "voice"; tmp.mkdir(exist_ok=True)

def tts(text, out):
    body = json.dumps({"text": text, "model_id": "eleven_v3", "language_code": "kk",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        out.write_bytes(r.read())

def length(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(f)]).decode())

if not (HERE / "music.wav").exists():
    subprocess.run([sys.executable, str(HERE / "music.py"), str(HERE / "music.wav"), "94"], check=True)

inputs, filters = [], []
for i, d in enumerate(data):
    f = tmp / f"s{d['id']:02d}.mp3"
    if not f.exists():
        print("дыбыстау:", d["text"]); tts(d["text"], f)
    room = d["dur"] - 1.0
    speed = min(1.25, max(1.0, length(f) / room))      # сахнаға сыймаса, сәл жылдамдатады
    inputs += ["-i", str(f)]
    filters.append(f"[{i + 2}:a]atempo={speed:.3f},adelay={int((d['start'] + 0.6) * 1000)}:all=1[v{i}]")

n = len(data)
mix = ";".join(filters) + ";" + "".join(f"[v{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0[voice];" \
      "[1:a]volume=0.22[m];[m][voice]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
out = HERE.parent.parent / "assets" / "video" / "bala_quqygy.mp4"
subprocess.run(["ffmpeg", "-y", "-i", str(HERE / "video_silent.mp4"), "-i", str(HERE / "music.wav"), *inputs,
                "-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                "-shortest", "-movflags", "+faststart", str(out)], check=True)
print("дайын:", out)
