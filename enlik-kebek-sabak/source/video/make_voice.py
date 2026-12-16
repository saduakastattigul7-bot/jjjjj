"""ElevenLabs арқылы әр сахнаның қазақша дыбысын жасайды (eleven_v3, language_code=kk)."""
import json, os, sys, subprocess, urllib.request
here = os.path.dirname(os.path.abspath(__file__))
VOICE = os.environ.get('VOICE_ID', 'JBFqnCBsd6RMkjVDRZzb')
out = os.path.join(here, 'audio'); os.makedirs(out, exist_ok=True)
scenes = json.load(open(os.path.join(here, 'scenes.json'), encoding='utf-8'))
prev = None
for s in scenes:
    path = os.path.join(out, s['id'] + '.mp3')
    if os.path.exists(path) and '--force' not in sys.argv:
        prev = s['text']; continue
    body = {"text": s['text'], "model_id": "eleven_v3", "language_code": "kk",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "xi-api-key": os.environ.get('XI_API_KEY', 'dummy')})
    with urllib.request.urlopen(req, timeout=180) as r, open(path, 'wb') as f:
        f.write(r.read())
    print('ok', s['id'])
for s in scenes:
    p = os.path.join(out, s['id'] + '.mp3')
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()
    s['audio'] = float(d)
json.dump(scenes, open(os.path.join(here, 'scenes_timed.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('total', round(sum(s['audio'] for s in scenes), 1))
