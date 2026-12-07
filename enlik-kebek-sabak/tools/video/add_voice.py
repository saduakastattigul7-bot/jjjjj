"""ElevenLabs арқылы қазақша дикторлық дауыс жасап, бейнеге қосады.

Қажет: ElevenLabs шотында ~2 000 кредит (мәтін ~1 400 таңба).
Кілт: ELEVENLABS_API_KEY ортасы айнымалысы (немесе прокси кілтті өзі қоятын Claude Code сессиясы).
Іске қосу (enlik-kebek-sabak қалтасынан):
    python3 tools/video/add_voice.py
Нәтиже: media/enlik-kebek-video.mp4 дауыспен жаңарады (дауыссыз нұсқасы ...-music-only.mp4 болып сақталады).
"""
import json, os, shutil, subprocess, sys, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
VOICE_ID = os.environ.get("ELEVEN_VOICE_ID", "JBFqnCBsd6RMkjVDRZzb")  # кез келген дауыс ID-ін қоюға болады
MODEL = os.environ.get("ELEVEN_MODEL", "eleven_v3")
KEY = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")

tl = json.load(open(os.path.join(HERE, "timeline.json")))
vo_dir = os.path.join(HERE, "voice"); os.makedirs(vo_dir, exist_ok=True)

def tts(text, out):
    body = json.dumps({"text": text, "model_id": MODEL, "language_code": "kk",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128",
                                 data=body, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r, open(out, "wb") as f:
            f.write(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs қатесі {e.code}: {e.read().decode()[:300]}")

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())

inputs, filters = [], []
for i, sc in enumerate(tl["scenes"]):
    mp3 = os.path.join(vo_dir, f"{i:02d}_{sc['id']}.mp3")
    if not os.path.exists(mp3):
        print("Дауыс жасалып жатыр:", sc["id"]); tts(sc["text"], mp3)
    d = dur(mp3)
    if d > sc["dur"] - 0.3:
        print(f"  Ескерту: «{sc['id']}» дауысы {d:.1f} с, сахна {sc['dur']:.1f} с — сәл қысқарту керек болуы мүмкін")
    inputs += ["-i", mp3]
    ms = int((sc["start"] + 0.4) * 1000)
    filters.append(f"[{i + 2}:a]adelay={ms}|{ms},volume=1.0[v{i}]")

video = os.path.join(ROOT, "media", "enlik-kebek-video.mp4")
silent = os.path.join(HERE, "video_silent.mp4")
music = os.path.join(HERE, "music.wav")
backup = video.replace(".mp4", "-music-only.mp4")
if os.path.exists(video) and not os.path.exists(backup):
    shutil.copy(video, backup)
if not os.path.exists(silent):
    silent = backup  # бейне ағыны осы файлдан алынады
if not os.path.exists(music):
    subprocess.check_call([sys.executable, os.path.join(HERE, "make_music.py"), os.path.join(HERE, "timeline.json"), music])
n = len(tl["scenes"])
mix = "".join(f"[v{i}]" for i in range(n))
fc = ";".join(filters) + f";{mix}amix=inputs={n}:normalize=0[voice];[1:a]volume=0.35[m];[m][voice]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", music, *inputs, "-filter_complex", fc,
                       "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", video])
print("Дайын: дауыспен", video)
