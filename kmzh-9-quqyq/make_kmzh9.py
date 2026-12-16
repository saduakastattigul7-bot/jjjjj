"""9-сынып, қазақ тілі: «Бала және жастар құқығы. Қарсылықты салалас құрмалас сөйлем».
Қысқа ҚМЖ (№130 бұйрық нысаны), мини суреттермен — .docx жасайды."""
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
MINI = os.path.join(HERE, 'img', 'mini')
OUT = os.path.join(HERE, 'KMZh_9-synyp_Bala_quqygy_qysqa.docx')
FONT = 'Times New Roman'

doc = Document()
sec = doc.sections[0]
sec.orientation = WD_ORIENT.LANDSCAPE
sec.page_width, sec.page_height = Cm(29.7), Cm(21.0)
sec.left_margin = sec.right_margin = Cm(1.5)
sec.top_margin = Cm(1.2); sec.bottom_margin = Cm(1.1)

st = doc.styles['Normal']; st.font.name = FONT; st.font.size = Pt(10.5)
st.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
st.paragraph_format.space_after = Pt(0); st.paragraph_format.space_before = Pt(0)
st.paragraph_format.line_spacing = 1.0


def shade(cell, hex_):
    tcPr = cell._tc.get_or_add_tcPr(); s = OxmlElement('w:shd')
    s.set(qn('w:val'), 'clear'); s.set(qn('w:color'), 'auto'); s.set(qn('w:fill'), hex_); tcPr.append(s)


def fix_widths(table, widths):
    table.autofit = False
    tbl = table._tbl; tblPr = tbl.tblPr
    for el in tblPr.findall(qn('w:tblW')): tblPr.remove(el)
    tw = OxmlElement('w:tblW'); tw.set(qn('w:w'), str(int(sum(w.twips for w in widths)))); tw.set(qn('w:type'), 'dxa'); tblPr.append(tw)
    lay = OxmlElement('w:tblLayout'); lay.set(qn('w:type'), 'fixed'); tblPr.append(lay)
    for i, gc in enumerate(tbl.tblGrid.findall(qn('w:gridCol'))): gc.set(qn('w:w'), str(int(widths[i].twips)))
    for r in table.rows:
        for i, c in enumerate(r.cells): c.width = widths[i]


def add_runs(p, text, bold=False, italic=False, size=None, color=None):
    """**қалың** және ~~курсив~~ белгілері"""
    for i, part in enumerate(text.split('**')):
        if not part: continue
        for j, sub in enumerate(part.split('~~')):
            if not sub: continue
            r = p.add_run(sub); r.bold = bold or (i % 2 == 1); r.italic = italic or (j % 2 == 1)
            r.font.name = FONT
            if size: r.font.size = Pt(size)
            if color: r.font.color.rgb = RGBColor.from_string(color)


def para(container, text='', bold=False, size=None, align=None, after=0, italic=False):
    p = container.add_paragraph()
    if align is not None: p.alignment = align
    p.paragraph_format.space_after = Pt(after)
    add_runs(p, text, bold, italic, size)
    return p


def cell_text(cell, lines, size=10, bold=False):
    cell.text = ''
    for k, ln in enumerate(lines):
        p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
        if ln.startswith('• ') or ln.startswith('– '):
            p.paragraph_format.left_indent = Cm(0.3); p.paragraph_format.first_line_indent = Cm(-0.3)
        add_runs(p, ln, bold=bold, size=size)


def cell_pics(cell, pics, width=3.1):
    """Ресурстар бағанына мини суреттер"""
    for name in pics:
        p = cell.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(2)
        p.add_run().add_picture(os.path.join(MINI, name + '.jpg'), width=Cm(width))


# ---------------- Тақырып бөлігі ----------------
para(doc, 'Қысқа мерзімді жоспар', bold=True, size=13, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)

HEAD = [
    ('Бөлім:', '…………………………………………'),
    ('Педагогтің тегі, аты, әкесінің аты:', '…………………………………………'),
    ('Күні:', '«____» ____________ 20___ ж.'),
    ('Сынып: 9', 'Қатысушылар саны: 22          Қатыспағандар саны: ___'),
    ('Сабақтың тақырыбы:', '**Бала және жастар құқығы. Қарсылықты салалас құрмалас сөйлем**'),
    ('Оқу бағдарламасына сәйкес оқу мақсаттары:',
     '**9.1.1.1** мәтін мазмұны бойынша дайындалған сұрақтарға болжаммен жауап беру, түпнұсқамен салыстыру;\n'
     '**9.4.4.2** салалас құрмалас сөйлемдердің мағыналық түрлерін ажырата білу, түрлендіру.'),
    ('Сабақтың мақсаты:',
     'Білім алушылар: мәтін бойынша сұрақтарға болжаммен жауап беріп, түпнұсқамен салыстырады; '
     'салалас құрмаластың мағыналық түрлерін ажыратып, кемінде 3 сөйлемді қарсылықты салаласқа түрлендіреді.'),
    ('Құндылық:', '«Адал азамат»: **заң және тәртіп**, **әділдік және жауапкершілік**.'),
]
t = doc.add_table(rows=0, cols=2); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER
for k, v in HEAD:
    r = t.add_row().cells
    cell_text(r[0], [k], size=10.5, bold=True); cell_text(r[1], v.split('\n'), size=10.5)
    shade(r[0], 'F3ECD8')
fix_widths(t, [Cm(6.2), Cm(20.5)])

para(doc, '', after=2)
para(doc, 'Сабақтың барысы', bold=True, size=11.5, align=WD_ALIGN_PARAGRAPH.CENTER, after=2)

# (кезең, педагог, оқушы, бағалау, ресурстар-мәтін, суреттер)
ROWS = [
 ('**Сабақтың басы**\n0–3 мин',
  ['Амандасу, түгендеу. «Электронды журнал» бағалау парағын экранға шығарады.',
   'Генератор арқылы **3 топқа** бөледі: «Құқық сақшылары», «Жас азаматтар», «Адал ұрпақ».',
   '**Психологиялық ахуал «Құқық шуағы»:** күнді басқанда тілек ашылады (тілектің бәрі — қарсылықты салалас сөйлем).'],
  ['Топқа отырады. Тілекті көршісіне дауыстап арнайды.'],
  ['Сабақ бойы «Электронды журнал» (мұғалім бағалайды).'],
  ['Интерактивті сайт'], ['01_toptar', '02_tilek']),
 ('**1-тапсырма**\nҮй жұмысы\n3–7 мин\n(1 балл)',
  ['**«Сиқырлы микрофон».** Үй жұмысы: «Адам құқықтарының жалпыға бірдей декларациясы» мәтінінен (7-тапсырма) себеп-салдар салалас сөйлемдерді теріп жазу.',
   'Микрофон «тиген» оқушы сөйлемін оқиды, сынып тексереді.'],
  ['Сөйлемін оқып, жалғаулығын атайды (~~себебі, өйткені, сондықтан~~).'],
  ['– себеп-салдар салаласты оқып, жалғаулығын атайды — 1 б.'],
  ['Сайт, дәптер'], ['03_mikrofon']),
 ('**Сабақтың ортасы**\nЖаңа білім\n7–12 мин',
  ['Тақырып пен мақсатты, бағалау критерийін таныстырады.',
   '**ЖИ бейнесабағы** «Қарсылықты салалас құрмалас сөйлем» (2:40). Жалғаулықтар: ~~бірақ, дегенмен, әйтсе де, сонда да, алайда, солай бола тұра, әйткенмен~~. Ескерту: «ал» — салыстырмалы, «-са да» — сабақтас.',
   '**Кітаппен жұмыс** (50–52-б.): ережедегі мысалдардан жалғаулықты табу; 6-тапсырма Ә — «декларация» мен «конвенция» сөздерінің аражігі.'],
  ['Бейнесабақты көріп, ережені оқиды, мысалдардан жалғаулықты табады.'],
  ['Ауызша кері байланыс.'],
  ['Бейнесабақ, оқулық 50–52-б.'], ['04_beinesabaq', '05_terminder']),
 ('**2-тапсырма**\nТоптық жұмыс\n12–22 мин\n(3 балл)',
  ['**«Мозаика».** Әр топ 6-тапсырма мәтінінің (51–52-б.) бір бөлігімен жұмыс істейді:',
   '1) **«Болжам кестесі»:** мәтінді оқымай сұрақтарға болжаммен жауап беріп, кейін түпнұсқамен салыстырады;',
   '2) саралау: 1-топ — **түрлендіреді**, 2-топ — **ажыратады**, 3-топ — **құрастырады**.',
   '**«Адал азамат» сәті:** «Заң баланы қорғайды, алайда заңды сақтау — әр азаматтың міндеті». Сөйлемнің түрін анықтап, мағынасын талқылайды.'],
  ['Болжайды, түпнұсқамен салыстырады. Нәтижені топпен қорғайды.'],
  ['– сұраққа болжаммен жауап береді — 1 б.', '– болжамын түпнұсқамен салыстырады — 1 б.', '– түрін ажыратады / қарсылықтыға түрлендіреді — 1 б.'],
  ['Топтық жұмыс парақтары, оқулық'], ['06_top1']),
 ('**3-тапсырма**\nЖұптық жұмыс\n22–28 мин\n(2 балл)',
  ['**«Сөйлем шеберханасы».** 6 сөйлемнің мағыналық түрін анықтап, қарсылықты емес сөйлемдерді қарсылықты салаласқа түрлендіреді.',
   'Өзара бағалау: **«Екі жұлдыз, бір тілек»**.'],
  ['Жұппен ақылдасып ажыратады, түрлендіреді; бір-бірін бағалайды.'],
  ['– мағыналық түрін ажыратады — 1 б.', '– қарсылықтыға түрлендіреді, үтір қояды — 1 б.'],
  ['Жұмыс парағы'], ['09_juptyq']),
 ('**4-тапсырма**\nЖеке жұмыс\n28–36 мин\n(3 балл)',
  ['**«Менің пікірім»** (оқулық, 8-тапсырма). «18 жасқа толмаған әрбір адам — бала»: болжамын жазып, түпнұсқамен салыстырады; 5–6 сөйлемнен пікір жазады, кемінде 3-і — қарсылықты салалас.',
   '~~Қолдау:~~ қажет оқушыларға жалғаулықтар тізімі мен сөйлем бастамалары беріледі, сөйлем саны 3-ке азайтылады.'],
  ['Өз пікірін қарсылықты салалас сөйлемдермен жазады.'],
  ['– болжап, түпнұсқамен салыстырады — 1 б.', '– кемінде 3 қарсылықты салалас құрайды — 1 б.', '– әр түрлі жалғаулық, үтір дұрыс — 1 б.'],
  ['Жұмыс парағы, дәптер'], ['10_jeke']),
 ('**5-тапсырма**\nБекіту\n36–40 мин\n(1 балл)',
  ['**«Құқық сандығы» ойыны:** 8 құлып. Топтар кезекпен жауап береді, дұрыс жауап құлыпты ашады.'],
  ['Жалғаулықты таңдап, түрін дәлелдейді.'],
  ['– қарсылықты салаласты ажыратады — 1 б.'],
  ['Интерактивті сайт'], ['11_sandyq']),
 ('**Сабақтың соңы**\n40–45 мин',
  ['**Рефлексия «Сыныптың Конвенциясы»:** әр оқушы бір мөр басады — «Толық түсіндім, сондықтан досыма түсіндіре аламын» / «Түсіндім, бірақ сұрағым бар» / «Қиналдым, дегенмен талпынамын».',
   '**Үй жұмысы:** 52-б., 10-тапсырма — мәтінді 7 сөйлемге сыйғызу. Қосымша: 5-тапсырма (50-б.) — монолог.'],
  ['Өз нәтижесін бағалайды, үй жұмысын жазып алады.'],
  ['Жиынтық балл журналға қойылады. Ең жоғары — **10 б.**: 9–10 — «5», 7–8 — «4», 5–6 — «3».'],
  ['Сайт, оқулық 50–52-б.'], ['12_refleksiya']),
]

tbl = doc.add_table(rows=1, cols=5); tbl.style = 'Table Grid'; tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
HDR = ['Кезең / уақыт', 'Педагогтің әрекеті', 'Оқушының әрекеті', 'Бағалау', 'Ресурстар']
W = [Cm(2.6), Cm(11.2), Cm(4.3), Cm(5.0), Cm(3.6)]
for i, h in enumerate(HDR):
    c = tbl.rows[0].cells[i]; cell_text(c, [h], size=10, bold=True); shade(c, 'DCEFF7')
    c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
trPr = tbl.rows[0]._tr.get_or_add_trPr(); th = OxmlElement('w:tblHeader'); th.set(qn('w:val'), 'true'); trPr.append(th)
for stage, ped, stu, ass, res, pics in ROWS:
    cells = tbl.add_row().cells
    cell_text(cells[0], stage.split('\n'), size=10); shade(cells[0], 'FBF6E6')
    cell_text(cells[1], ped); cell_text(cells[2], stu)
    cell_text(cells[3], (['**Дескриптор:**'] if ass[0].startswith('– ') else []) + ass)
    cell_text(cells[4], res, size=9.5); cell_pics(cells[4], pics)
    cells[4].paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
    # жолдың бөлініп кетпеуі
    tp = cells[0]._tc.getparent().get_or_add_trPr(); cs = OxmlElement('w:cantSplit'); cs.set(qn('w:val'), 'true'); tp.append(cs)
fix_widths(tbl, W)

# ---------------- Қысқа түсіндірме ----------------
para(doc, '', after=2)
para(doc, 'Сабақты жоспарлауға негіз болған мәліметтер', bold=True, size=11.5, align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
EXPL = [
 '**Сынып.** 9-сынып, 22 білім алушы, жасы 14–15. Сабақ — 45 минут. Оқушылар салалас құрмалас сөйлемнің түрлерін, себеп-салдар салаласты біледі; сондықтан үй жұмысы осы білімге сүйеніп өзектендіріледі.',
 '**Саралау.** Дайындық деңгейі аралас: топтарға күрделілігі әр түрлі тапсырма (түрлендіру / ажырату / құрастыру) беріледі; жеке жұмыста қолдау (тірек жалғаулықтар, сөйлем бастамасы, азайтылған көлем) қарастырылған. Ерекше білім беру қажеттілігі бар білім алушы болған жағдайда тапсырма көлемі мен уақыты бейімделеді.',
 '**Құндылық.** «Адал азамат» бағдарламасының «Заң және тәртіп», «Әділдік және жауапкершілік» құндылықтары құқық тақырыбындағы мәтіндер мен «Адал азамат» сәті арқылы кіріктірілді: оқушылар құқық пен міндеттің бірлігін қарсылықты салалас сөйлеммен өзі тұжырымдайды.',
 '**Қауіпсіздік.** Құқық бұзушылық мысалдары жеке оқушыға қатысты талқыланбайды (эмоциялық қауіпсіздік); топқа ауысқанда тәртіп, проектор мен дыбыс деңгейі ескеріледі. Материалдарда оқушылардың дербес деректері көрсетілмейді.',
]
for e in EXPL: para(doc, e, size=10.5, after=1)

para(doc, '', after=2)
para(doc, 'Пайдаланылған ресурстар', bold=True, size=11.5, align=WD_ALIGN_PARAGRAPH.CENTER, after=2)
RES = [
 '1. Мамаева М. т.б. Қазақ тілі: 9-сыныпқа арналған оқулық. — ________, 20___. — 50–52-б. (https://okulyk.kz/kazahskij-jazyk/374)',
 '2. Адам құқықтарының жалпыға бірдей декларациясы (БҰҰ, 1948 ж.); Бала құқықтары туралы конвенция (БҰҰ, 1989 ж.).',
 '3. «Адал азамат» біртұтас тәрбие бағдарламасы (ҚР Оқу-ағарту министрінің 2025 ж. 26 мамырдағы №123 бұйрығы).',
 '4. Авторлық интерактивті сайт, жұмыс парақтары; ЖИ бейнесабағы (2:40). Пайдаланылған ЖИ құралы: ____________________.',
]
for e in RES: para(doc, e, size=10.5, after=1)

doc.save(OUT)
print(OUT)
