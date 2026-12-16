"""«Еңлік-Кебек» сабағының ҚЫСҚА ҚМЖ-сы — мұғалім берген үлгі (шаблон) құрылымы бойынша,
мини суреттермен. Бір кесте: тақырып бөлігі + «Сабақтың барысы» (5 баған)."""
import os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, 'kmzh_img')
OUT = os.path.join(HERE, '..', 'pdf', 'KMZh_qysqa_8G_Enlik-Kebek.docx')
FONT = 'Times New Roman'

doc = Document()
sec = doc.sections[0]
sec.orientation = WD_ORIENT.LANDSCAPE
sec.page_width, sec.page_height = Cm(29.7), Cm(21.0)
sec.left_margin = sec.right_margin = Cm(1.5)
sec.top_margin = Cm(1.2); sec.bottom_margin = Cm(1.1)
st = doc.styles['Normal']; st.font.name = FONT; st.font.size = Pt(10)
st.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
st.paragraph_format.space_after = Pt(0); st.paragraph_format.space_before = Pt(0)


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
        for i, tc in enumerate(r._tr.tc_lst):
            span = tc.tcPr.find(qn('w:gridSpan')) if tc.tcPr is not None else None
            n = int(span.get(qn('w:val'))) if span is not None else 1
            start = sum(int(t.tcPr.find(qn('w:gridSpan')).get(qn('w:val'))) if t.tcPr is not None and t.tcPr.find(qn('w:gridSpan')) is not None else 1 for t in r._tr.tc_lst[:i])
            w = sum(int(x) for x in widths[start:start + n])
            tcW = tc.get_or_add_tcPr().get_or_add_tcW(); tcW.set(qn('w:w'), str(int(w / 635))); tcW.set(qn('w:type'), 'dxa')


def add_runs(p, text, bold=False, size=None):
    """**қалың**, ~~курсив~~"""
    for i, part in enumerate(text.split('**')):
        if not part: continue
        for j, sub in enumerate(part.split('~~')):
            if not sub: continue
            r = p.add_run(sub); r.bold = bold or i % 2 == 1; r.italic = j % 2 == 1
            r.font.name = FONT
            if size: r.font.size = Pt(size)


def fill(cell, lines, bold=False, size=10, align=None):
    cell.text = ''
    for k, ln in enumerate(lines):
        p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
        if align is not None: p.alignment = align
        if ln.startswith('– ') or ln.startswith('• '):
            p.paragraph_format.left_indent = Cm(0.3); p.paragraph_format.first_line_indent = Cm(-0.3)
        add_runs(p, ln, bold=bold, size=size)


def pics(cell, names, width):
    p = cell.add_paragraph(); p.paragraph_format.space_before = Pt(2); p.paragraph_format.space_after = Pt(2)
    for k, n in enumerate(names):
        if k: p.add_run('  ')
        p.add_run().add_picture(os.path.join(IMG, n + '.jpg'), width=Cm(width))


p0 = doc.add_paragraph(); p0.alignment = WD_ALIGN_PARAGRAPH.CENTER; p0.paragraph_format.space_after = Pt(4)
add_runs(p0, 'Қысқа мерзімді жоспар', bold=True, size=13)

# ---------- Тақырып бөлігі (үлгі бойынша) ----------
h = doc.add_table(rows=0, cols=3); h.style = 'Table Grid'; h.alignment = WD_TABLE_ALIGNMENT.CENTER


def label_value(label, value_lines):
    c = h.add_row().cells; b = c[1].merge(c[2])
    fill(c[0], [label], bold=True); fill(b, value_lines); shade(c[0], 'F3ECD8')


label_value('Бөлім:', [''])
label_value('Педагогтің тегі, аты, әкесінің аты:', [''])
label_value('Күні:', [''])
c = h.add_row().cells
fill(c[0], ['Сынып: 8'], bold=True); fill(c[1], ['Қатысушылар саны: 28']); fill(c[2], ['Қатыспағандар саны:']); shade(c[0], 'F3ECD8')
label_value('Сабақтың тақырыбы:', ['**Ш. Құдайбердіұлының «Еңлік-Кебек» дастанындағы тарихи тұлғалар**'])
label_value('Оқу бағдарламасына сәйкес оқыту мақсаттары:', [
    '8.2.2.1 автор бейнесі мен кейіпкерлер қарым-қатынасының тілдік көрінісін талдау;',
    '8.3.2.1 шығармадағы материалдық және рухани құндылықтарды заманауи тұрғыда салыстырып, жаңашылдығына баға беру.'])
label_value('Сабақтың мақсаты', [
    'Дастандағы тарихи тұлғалардың (Кеңгірбай би, Кебек, Еңлік) сөзі мен іс-әрекетін кемінде екі дәйексөзбен көрсетіп, '
    'кейіпкерлер қарым-қатынасының тілдік көрінісін талдайды; материалдық және рухани құндылықтарды ажыратып, бүгінгі заманмен салыстырады.',
    '**Құндылық:** «Адал азамат» — заң және тәртіп, әділдік және жауапкершілік.'])
fix_widths(h, [Cm(6.4), Cm(12.3), Cm(8.0)])

W = [Cm(2.5), Cm(10.6), Cm(4.4), Cm(5.0), Cm(4.2)]
t = doc.add_table(rows=0, cols=5); t.style = 'Table Grid'; t.alignment = WD_TABLE_ALIGNMENT.CENTER


def row():
    return t.add_row().cells


c = row(); m = c[0].merge(c[4]); fill(m, ['Сабақтың барысы'], bold=True, size=10.5, align=WD_ALIGN_PARAGRAPH.CENTER); shade(m, 'DCEFF7')
c = row()
for i, h in enumerate(['Сабақтың кезеңі / уақыты', 'Педагогтің әрекеті', 'Оқушының әрекеті', 'Бағалау', 'Ресурстар']):
    fill(c[i], [h], bold=True, align=WD_ALIGN_PARAGRAPH.CENTER); shade(c[i], 'DCEFF7')

# (кезең, педагог, [суреттер], оқушы, бағалау, ресурстар)
STAGES = [
 ('Сабақтың басталуы\n7 мин', [
  (['Амандасу, түгендеу. «Электронды журнал» бағалау парағын экранға шығарады. Мұғалім бағалайды.',
    '**Психологиялық ахуал: «Иә» ойыны.** 5 сұрақ: Сабақтың мақсатына жетеміз бе? Белсене қатысамыз ба? Көңіл-күйіміз жақсы бола ма? Тапсырмаларды жүйелі орындаймыз ба? Бір-бірімізге құрмет көрсетеміз бе?',
    '**4 топқа бөлу:** «Би сөзі», «Ер Кебек», «Ару Еңлік», «Ақын үні». Рөлдер — оқулық, 104-б., 10-тапсырма («Әдеби шеңбер»).'],
   ['psy', 'groups'],
   ['Бірауыздан «Иә!» деп жауап береді.', 'Топқа отырып, рөлдерді бөліседі.'],
   ['Білім алушылар сабақ бойы «Электронды журнал» арқылы бағаланады.'],
   ['Интерактивті сайт', 'Оқулық, 104-б.']),
  (['**Үй жұмысы (1-тапсырма). «Оқиғалар тізбегі».** Дастанның 6 оқиғасы аралас беріледі; топтар кезекпен таспаға ретімен орналастырады. Қосымша сұрақ: «Шарықтау шегі қай оқиға? Неліктен?»'],
   ['hw'],
   ['Оқиғаларды хронологиялық ретпен қояды, шарықтау шегін дәлелдейді.'],
   ['**Дескриптор**', '– оқиғаларды хронологиялық ретпен дұрыс орналастырады — **1 балл**', '**Барлығы: 1 балл**'],
   ['Интерактивті сайт']),
 ]),
 ('Сабақтың ортасы\n30 мин', [
  (['Сабақ мақсатымен таныстырады.',
    '**Жаңа білім:** ЖИ анимациялық бейнесабағы «Еңлік-Кебек — аңыз емес, тарих» (2:26). Көру алдында: тарихи тұлғалардың есімін жазып алу.',
    '**«Адал азамат» сәті:** XVIII ғасырда дауды би шешкен, бүгін заң әр адамның өмір сүруге құқығын қорғайды. «Неліктен заң бәріне бірдей болуы керек?»'],
   ['video'],
   ['Бейнені көріп, тұлғаларды жазады; би үкімін бүгінгі заңмен салыстырады.'],
   ['Мұғалімнің ауызша кері байланысы'],
   ['Бейнесабақ', 'ҚР Конституциясы']),
  (['**Топтық жұмыс (2-тапсырма). «Тұлға және тіл».** Кітаппен жұмыс: оқулық, 103-б., 4-тапсырма кестесін толтырады (портреті, мінезі, іс-әрекеті) + **тілдік көрінісі (дәйексөз)** және **автордың көзқарасы**. 4-топ — 103-б., 2-тапсырма (тарихи дерек). Әр топқа 3 бағыттаушы сұрақ.',
    '~~Саралау:~~ қолдау қажет оқушыға мәтін беттері мен сұрақтар; жоғары деңгейге — көркемдегіш құралдардың қызметі.'],
   ['group'],
   ['Мәтіннен дәйексөз табады, тұлғаны сипаттайды, постерді қорғайды.', 'Өзара бағалау: «Екі жұлдыз, бір тілек».'],
   ['**Дескриптор**', '– тұлғаның портреті мен мінезін мәтінге сүйеніп сипаттайды — **1 балл**', '– қарым-қатынастың тілдік көрінісін кемінде 2 дәйексөзбен көрсетеді — **1 балл**', '– автордың көзқарасын анықтап, жұмысты қорғайды — **1 балл**', '**Барлығы: 3 балл**'],
   ['Оқулық, 103–104-б.', 'Постер, маркер', 'Интерактивті сайт']),
  (['**Жұптық жұмыс (3-тапсырма). «Екі заман — екі таразы».** 12 сөз карточкасын материалдық және рухани құндылықтарға бөледі; «Сол заманда не басым?» / «Бүгін не маңызды?» бағандарын толтырып, «Дастанның жаңашылдығы — …» сөйлемін аяқтайды.',
    '**«Адал азамат» сәті:** «Кеңгірбай бидің шешімі әділ ме? Әділдік пен жауапкершілік қашан бірге жүреді?»'],
   ['pair'],
   ['Жұппен құндылықтарды топтастырып, екі заманды салыстырады.', 'Өзара тексеру: «Бағдаршам».'],
   ['**Дескриптор**', '– материалдық және рухани құндылықтарды ажыратады — **1 балл**', '– бүгінгі заманмен салыстырып, жаңашылдығына дәлел келтіреді — **1 балл**', '**Барлығы: 2 балл**'],
   ['Жұмыс парағы 1', 'Интерактивті сайт']),
  (['**Жеке жұмыс (4-тапсырма). «Би орнында болсам…»** (оқулық, 104-б., «Баға беру», 3-сұрақ). **РАФТ тәсілі:** Р — Кеңгірбай би; А — Тобықты мен Найман елі; Ф — би сөзі (үкім), 6–7 сөйлем; Т — «Еңлік пен Кебекке әділ шешім». Кемінде бір дәйексөз, соңында бүгінгі заң тұрғысынан баға.',
    '**ЕББҚ оқушысына:** суретті есіммен сәйкестендіру, мінез сөзін таңдау, сөйлем үлгісін толықтыру (+2 мин, мұғалім көмегі).'],
   ['solo'],
   ['Би рөліне еніп, өз үкімін жазады, дәйексөзбен негіздейді.'],
   ['**Дескриптор**', '– би рөлінде өз шешімін нақты білдіреді — **1 балл**', '– шешімін дастаннан дәйексөзбен негіздейді — **1 балл**', '– бүгінгі заң мен адамгершілік тұрғысынан бағалайды — **1 балл**', '**Барлығы: 3 балл**', '~~ЕББҚ: әр қадам — 1 балл.~~'],
   ['Жұмыс парағы 2, 3', 'Оқулық, 104-б.']),
  (['**Бекіту (5-тапсырма). «Алтын құмсағат» ойыны.** Топтар кезекпен карточка ашады; 20 секундта белгі бойынша тарихи тұлғаны не ұғымды табады (Кеңгірбай, Еңлік, Кебек, Шәкәрім, М. Әуезов, Шыңғыстау…).'],
   ['game'],
   ['Топ ішінде ақылдасып, кезекпен жауап береді.'],
   ['**Дескриптор**', '– белгісі бойынша тұлғаны не ұғымды дұрыс анықтайды — **1 балл**', '**Барлығы: 1 балл**'],
   ['Интерактивті сайт']),
 ]),
 ('Сабақтың аяқталуы\n3 мин', [
  (['**Рефлексия: «Шыңғыстау шыңына шығу».** Әр оқушы стикерін таудың бір деңгейіне жапсырады: Шың — «Бәрін түсіндім, басқаға түсіндіре аламын» / Беткей — «Түсіндім, бірақ сұрағым бар» / Етек — «Әлі де көмек керек».',
    '**«Адал азамат»:** «Мен заңды құрметтеймін, әділ болуға және өз шешімім үшін жауап беруге тырысамын».'],
   ['refl', 'home'],
   ['Бүгінгі сабақта не үйренгенін бағалайды.'],
   ['Жиналған балл саналып, журналға жалпы балл қойылады.', 'Максималды балл: 10', '(9–10 — «5», 7–8 — «4», 5–6 — «3»)'],
   ['**Үй жұмысы:**', 'Оқулық, 104-б., 11-тапсырма: Еңліктің не Кебектің атынан досына хат «Саған айтар сырым бар» (10–12 сөйлем, 2 дәйексөз).', 'Қосымша: Шәкәрім дастаны мен М. Әуезов пьесасын Венн диаграммасымен салыстыру.']),
 ]),
]

for stage, rows in STAGES:
    first = None
    for ped, imgs, stu, ass, res in rows:
        c = row()
        if first is None:
            first = c[0]; fill(first, stage.split('\n')); shade(first, 'FBF6E6')
        else:
            first = first.merge(c[0])
        fill(c[1], ped); pics(c[1], imgs, 4.3)
        fill(c[2], stu); fill(c[3], ass); fill(c[4], res)
    # біріктірілген ұяшықтағы бос параграфтарды тазалау
    for p in first.paragraphs[2:]:
        if not p.text.strip(): p._p.getparent().remove(p._p)
fix_widths(t, W)

p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(4)
add_runs(p, '~~Ескерту: бейнесабақтың дикторлық мәтіні ElevenLabs жасанды интеллект құралымен дыбысталды. '
            'Материалдарда білім алушылардың дербес деректері көрсетілмеген.~~', size=9)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
doc.save(OUT)
print(os.path.abspath(OUT))
