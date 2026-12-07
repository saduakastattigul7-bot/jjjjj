import json, subprocess, sys, urllib.request, os
here=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]
os.makedirs(out,exist_ok=True)
items=json.load(open(os.path.join(here,'narration.json'),encoding='utf-8'))
VOICE='JBFqnCBsd6RMkjVDRZzb'
for it in items:
    p=os.path.join(out,it['id']+'.mp3')
    if os.path.exists(p): continue
    body=json.dumps({"text":it['text'],"model_id":"eleven_v3","language_code":"kk","voice_settings":{"stability":0.5,"similarity_boost":0.75}}).encode()
    req=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128',data=body,headers={'xi-api-key':'proxy-injected','Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=180) as r: open(p,'wb').write(r.read())
    print('ok',it['id'])
for it in items:
    p=os.path.join(out,it['id']+'.mp3')
    d=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]).decode().strip()
    print(it['id'],d)
