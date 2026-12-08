import subprocess, json, sys
pdf, out = sys.argv[1], sys.argv[2]
heads = ["Кіріспе","1-бөлім. Тарихтағы Едіге және халық жадындағы Едіге","2-бөлім. Мәшһүр Жүсіп жазбаларындағы Ер Едіге",
"2.1. Едіге туралы мәтіндердің сипаттамасы","2.2. Шығу тегі: диуана әке мен пері шеше","2.3. Бала Едігенің төрелігі",
"2.4. Тоқтамыспен қақтығыс","2.5. Кейқуат және батырдың соңы","2.6. Мәтіндегі жер-су атаулары",
"3-бөлім. Мәшһүр Жүсіптің көзқарасы және тарихпен салыстыру","3.1. Мәшһүр Жүсіп — сыни көзбен қарайтын зерттеуші",
"3.2. Мәшһүр жазбасы мен тарихи деректерді салыстыру","Қорытынды","Пайдаланылған әдебиеттер"]
txt = subprocess.run(["pdftotext","-layout",pdf,"-"],capture_output=True,text=True).stdout.split("\f")
norm = lambda s: " ".join(s.split()).upper()
pages = [norm(t) for t in txt]
res = {}; start = 2
for h in heads:
    key = norm(h)[:28]
    top = not h[0].isdigit() or "бөлім" in h   # chapter headings open a page
    for i in range(start, len(pages)):
        p = pages[i]
        if (p.startswith(key) if top else key in p):
            res[h] = str(i + 1); start = i; break
json.dump(res, open(out,"w"), ensure_ascii=False, indent=1); print(res, len(res))
