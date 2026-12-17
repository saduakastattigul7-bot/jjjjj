"""Конкурсқа жіберілетін құжаттар:
  - Қосымша (сайт беттерінің скриншоттары) .docx
  - 1-қосымша: Байқауға қатысуға өтінім .docx
  - 2-қосымша: Авторлықты және академиялық адалдықты растайтын мәлімдеме .docx
"""
import os
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.section import WD_ORIENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'konkurs')
os.makedirs(OUT, exist_ok=True)
F = 'Times New Roman'

NAME = 'Мусаева Бибігүл Омарханқызы'
ORG = 'Алматы қаласы Білім басқармасының «№214 жалпы білім беретін мектеп» КММ'
TOPIC = 'Ш. Құдайбердіұлының «Еңлік-Кебек» дастанындағы тарихи тұлғалар'
KMZH_FILE = 'Musaeva_BO_KMZh_8-synyp_Enlik-Kebek.pdf'
AI = ('Claude (Anthropic) — электронды оқулық-сабақты (интерактивті сайт), анимациялық бейнесабақты, '
      'жұмыс парақтарын әзірлеуге және ҚМЖ мәтінін рәсімдеуге көмекші құрал ретінде; '
      'ElevenLabs — бейнесабақтың дикторлық мәтінін қазақ тілінде дыбыстау үшін.')


def new_doc(landscape=False, size=12):
    d = Document(); s = d.sections[0]
    if landscape:
        s.orientation = WD_ORIENT.LANDSCAPE; s.page_width, s.page_height = Cm(29.7), Cm(21)
        s.left_margin = s.right_margin = Cm(1.5); s.top_margin = Cm(1.2); s.bottom_margin = Cm(1.0)
    else:
        s.page_width, s.page_height = Cm(21), Cm(29.7)
        s.left_margin = Cm(2.5); s.right_margin = Cm(1.5); s.top_margin = s.bottom_margin = Cm(2)
    st = d.styles['Normal']; st.font.name = F; st.font.size = Pt(size)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), F); st.paragraph_format.space_after = Pt(0)
    d.core_properties.author = ''; d.core_properties.last_modified_by = ''
    return d


def para(d, text='', bold=False, italic=False, align=None, after=0, size=None):
    p = d.add_paragraph(); p.paragraph_format.space_after = Pt(after)
    if align is not None: p.alignment = align
    if text:
        r = p.add_run(text); r.bold = bold; r.italic = italic; r.font.name = F
        if size: r.font.size = Pt(size)
    return p


# ---------------- Қосымша: сайт беттері ----------------
d = new_doc(landscape=True, size=11)
PAGES = [('Қосымша. Электронды оқулық-сабақ беттері',
          [('cover', 'Мұқаба (3D кітап)'), ('psy', 'Психологиялық ахуал: «Иә» ойыны'),
           ('hw', '1-тапсырма: «Оқиғалар тізбегі»'), ('video', 'Анимациялық видео және «Адал азамат» сәті')]),
         ('Қосымша. Электронды оқулық-сабақ беттері (жалғасы)',
          [('group', '2-тапсырма: топтық жұмыс (кітаппен жұмыс)'), ('pair', '3-тапсырма: жұптық жұмыс'),
           ('game', '5-тапсырма: «Алтын құмсағат»'), ('refl', 'Рефлексия: «Шыңғыстау шыңы»')])]
for pi, (title, items) in enumerate(PAGES):
    p = para(d, title, bold=True, after=8, size=15)
    if pi: p.paragraph_format.page_break_before = True
    t = d.add_table(rows=2, cols=2); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for j, (img, cap) in enumerate(items):
        c = t.rows[j // 2].cells[j % 2]; c.width = Cm(13.3)
        pp = c.paragraphs[0]; pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pp.add_run().add_picture(os.path.join(HERE, 'appendix_img', img + '.jpg'), width=Cm(12.8))
        cp = c.add_paragraph(); cp.paragraph_format.left_indent = Cm(0.2)
        cp.paragraph_format.space_before = Pt(3); cp.paragraph_format.space_after = Pt(10)
        r = cp.add_run(cap); r.bold = True
d.save(os.path.join(OUT, 'Qosymsha_sait_betteri.docx'))

# ---------------- 1-қосымша: өтінім ----------------
d = new_doc()
para(d, '1-қосымша', italic=True, bold=True, align=WD_ALIGN_PARAGRAPH.RIGHT, after=10)
para(d, 'Байқауға қатысуға өтінім', bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=6)
ROWS = [('Мәлімет', 'Толтырылатын ақпарат'),
        ('Қатысушының тегі, аты, әкесінің аты (болған жағдайда)', NAME),
        ('Білім беру ұйымының толық атауы', ORG),
        ('Аудан / қала', '____________________ ауданы / Алматы қаласы'),
        ('Лауазымы, оқытатын пәні', ''),
        ('Байқау бағыты', 'Қазақ тілі мен әдебиеті (Т1)'),
        ('Сыныбы', '8'),
        ('Сабақ тақырыбы', TOPIC),
        ('Байланыс телефоны', ''),
        ('Электрондық пошта', ''),
        ('Ұсынылған файлдар тізімі',
         f'1) {KMZH_FILE} — ҚМЖ, қысқаша түсіндірме, қосымшалар (электронды оқулық-сабақ беттері, жұмыс парақтары);\n'
         '2) 1-қосымша — байқауға қатысуға өтінім (скан-көшірме);\n'
         '3) 2-қосымша — авторлықты және академиялық адалдықты растайтын мәлімдеме (скан-көшірме).')]
t = d.add_table(rows=0, cols=2); t.style = 'Table Grid'
for i, (a, b) in enumerate(ROWS):
    c = t.add_row().cells
    for cell, txt in ((c[0], a), (c[1], b)):
        cell.text = ''
        for k, ln in enumerate(txt.split('\n')):
            p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
            r = p.add_run(ln); r.font.name = F; r.bold = (i == 0)
            if cell is c[0]: p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    c[0].width = Cm(7.5); c[1].width = Cm(9.5)
para(d, after=6)
for ln in ['Осы Ережемен таныстым. Байқауды ұйымдастыру, бағалау, нәтижелерді хабарлау және марапаттау мақсатында '
           'өтінімдегі дербес деректерімді өңдеуге келісім беремін. Деректер осы мақсаттар шегінде және қолданыстағы '
           'заңнамаға сәйкес өңделеді. Жеңімпаз немесе жүлдегер болған жағдайда аты-жөнімнің, білім беру ұйымымның '
           'және жүлделі орнымның Байқау қорытындысында жариялануына келісім беремін.']:
    p = para(d, ln, after=14); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
para(d, 'Күні: «____» ____________ 2026 ж.                         Қолы: ____________________')
d.save(os.path.join(OUT, 'Musaeva_BO_1-qosymsha_Otinim.docx'))

# ---------------- 2-қосымша: мәлімдеме ----------------
d = new_doc()
para(d, '2-қосымша', italic=True, bold=True, align=WD_ALIGN_PARAGRAPH.RIGHT, after=10)
para(d, 'Авторлықты және академиялық адалдықты растайтын мәлімдеме', bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=10)
L = [f'Мен, {NAME},',
     f'«{TOPIC}» тақырыбындағы ҚМЖ-ны өзім әзірлегенімді растаймын.',
     'Өзге авторлардың пайдаланылған материалдарының дереккөздері көрсетілген.',
     'Ұсынылған мәліметтер дұрыс. Білім алушылардың дербес деректері жарияланбаған.',
     'Жасанды интеллект құралдарын қолдану туралы мәлімет (тиістісін белгілеу):',
     '☐ Қолданылған жоқ.',
     '☒ Қолданылды. Құралдың атауы және қолданылу мақсаты:',
     AI,
     'Ұсынылған материалдардың пәндік және әдістемелік дұрыстығына жауап беремін.',
     'Ережеде белгіленген академиялық адалдық талаптарымен таныстым.']
for ln in L:
    p = para(d, ln, after=4); p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    if ln == AI: p.paragraph_format.left_indent = Cm(0.6); p.runs[0].italic = True
para(d, after=16)
para(d, 'Күні: «____» ____________ 2026 ж.                         Қолы: ____________________')
d.save(os.path.join(OUT, 'Musaeva_BO_2-qosymsha_Malimdeme.docx'))
print('ok', OUT)
