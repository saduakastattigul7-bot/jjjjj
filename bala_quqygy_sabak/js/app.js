/* Қазақ тілі, 9-сынып. §6 «Бала құқықтарының қорғалуы» — электронды сабақ */
{
const I = Art.icons;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
if (inFrame) document.documentElement.classList.add('framed');

/* ───────── Деректер ───────── */
const STUDENTS = ['Құдірет','Айару','Мұхаммад','Нұрай','Таңым','Аян','Нұрдаулет','Нұрсұлтан','Алуа','Медина','Қасиет','Асылай','Дулат','Мирас','Балауса','Серік','Жансезім','Гүлназ'];
const GROUPS = [
  { name: 'Әділет', note: 'әділ бол', icon: () => I.scales() },
  { name: 'Адалдық', note: 'шыншыл бол', icon: () => I.heart('#E8B33C') },
  { name: 'Жауапкершілік', note: 'сөзіңде тұр', icon: () => I.shield() }
];
const TASKS = [
  { k: 't1', n: '1-тапсырма', s: 'Үй жұмысы', max: 1, page: 'uy-jumysy' },
  { k: 't2', n: '2-тапсырма', s: 'Топтық', max: 3, page: 'toptyq' },
  { k: 't3', n: '3-тапсырма', s: 'Жұптық', max: 2, page: 'juptyq' },
  { k: 't4', n: '4-тапсырма', s: 'Жеке', max: 3, page: 'jeke' },
  { k: 't5', n: '5-тапсырма', s: 'Бекіту', max: 1, page: 'bekitu' }
];
const MAXSUM = TASKS.reduce((a, t) => a + t.max, 0);
const DESC = {
  t1: [['Үй жұмысын (7-тапсырма) толық орындап, мазмұнын айтып береді, сыныптастарының сұрағына дәлелді жауап береді', 1]],
  t2: [['Мәтіннің тақырыбы мен онда көтерілген мәселені анықтайды', 1],
       ['Топ тапсырмасына сай мәтінді талдап, мәтіннен дәлел келтіреді', 1],
       ['Нәтижені «Еркін микрофон» әдісімен топ атынан қорғап, сұраққа жауап береді', 1]],
  t3: [['Салалас құрмалас сөйлемнің мағыналық түрлерін ажыратады', 1],
       ['Мәтін бойынша жалғаулықты және жалғаулықсыз қарсылықты салалас құрастырып, тыныс белгісін дұрыс қояды', 1]],
  t4: [['Мәтіндегі мәселеге оқырманның қарым-қатынасын анықтайтын 2 талқылау сұрағын құрастырады', 1],
       ['Жай сөйлемдерді қарсылықты салалас құрмалас сөйлемге түрлендіреді', 1],
       ['Салалас сөйлемді басқа мағыналық түрге түрлендіреді', 1]],
  t5: [['«Алтын құмсағат» ойынының сұрағына дұрыс жауап беріп, жауабын дәлелдейді', 1]]
};

/* ───────── Сақтау (бет ауысқанда жойылмайды) ───────── */
const KEY = 'bq9-bala-quqygy-v1';
const blank = () => ({ absent: [], scores: {}, groups: null, leads: [], leaves: {}, yes: [0, 0, 0, 0, 0], game: { used: [], coins: [0, 0, 0] }, openedCover: false });
let S = blank();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const present = () => STUDENTS.filter(n => !S.absent.includes(n));
const groupOf = n => S.groups ? S.groups.findIndex(g => g.includes(n)) : -1;
const sc = (n, k) => (S.scores[n] || {})[k];
const total = n => TASKS.reduce((a, t) => a + (sc(n, t.k) || 0), 0);
const anyScore = n => TASKS.some(t => sc(n, t.k) != null);
const level = n => {
  if (!anyScore(n)) return ['—', ''];
  const t = total(n);
  return t >= 9 ? ['Жоғары (5)', 'a'] : t >= 7 ? ['Жақсы (4)', 'b'] : t >= 5 ? ['Орта (3)', 'c'] : ['Төмен (2)', 'd'];
};

/* ───────── Белгішелер ───────── */
const ic = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  jr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/><circle cx="16" cy="16" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 14h6M9 17h4"/></svg>'
};

/* ───────── Көмекші блоктар ───────── */
const head = (small, title, tags = '') => `<div class="hd"><h1 class="pt"><small>${small}</small>${title}</h1><div class="tags">${tags}</div></div>`;
const adal = (title, text) => `<div class="adal">${I.shield()}<p><b>«Адал азамат» · ${title}.</b> ${text}</p></div>`;
const desc = k => {
  const rows = DESC[k], t = TASKS.find(x => x.k === k);
  return `<table class="desc"><thead><tr><th>Дескриптор · ${t.n}</th><th>Балл</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody>
  <tfoot><tr><td>Барлығы</td><td>${t.max}</td></tr></tfoot></table>`;
};
const timer = min => `<div class="timer" data-min="${min}"><span class="tm">${String(min).padStart(2, '0')}:00</span>
  <button data-a="go" aria-label="Бастау">${ic.play}</button><button data-a="rs" aria-label="Қайта">${ic.reset}</button></div>`;
const toJr = k => `<button class="tb gold" data-jr="${k}">${ic.jr} Журналға баға қою</button>`;
const ptsBadge = k => `<span class="badge">${TASKS.find(t => t.k === k).max} балл</span>`;

/* ───────── Мәтін (оқулық, 100–102 б.) ───────── */
const BOOKTEXT = `<h4>Бала Қасымның тағдыры</h4>
<p>...Бірақ күндер өтті. Қасым жетім болды. Жетімдік бұған өзінің барлық суық пішінін емін-еркін танытты. Қатал тағдыр мықты қолымен қатты ұстады.</p>
<p>Әжесі өткен соң «жақынымын» деп, жаны ашыған ие болып шығып, Иса деген ағайыны Қасымды қолына алды. Қасымның әке-шешесінен отыз шақты қой, он шақты қара қалып еді. Исаға Қасымның малын берерде жұрт: «Жетімнің малына қиянат қылма! Өзін адам қыл, күт, асыра, жылатпа!» – деп тапсырған болып беріп еді.</p>
<p>Исаның балалары көп, малы жоққа жақын кедей болатын. Ырысқақ долы қатыны Қадиша мен Иса Қасымды алғаш қолына кіргізіп алысымен, малды өз малындай баурай бастады. Олар Қасыммен бірге келген малдың санын азсынып, әрқайсысының түсін атап: «Әне бір көк саулық пен қарабас қойды соғымға жібереміз, қасқа сиырды сатып, үй ішіне, бала-шағаға саудагерден бұл аламыз», – деп ашық кеңесіп жатты...</p>
<p>Қасымның көңіліне жетімдік, әлсіздік қайғысы зіл қара тастай орнап қалды. Аз заман өткенде бұрынғы толық ажарлы бала аппақ болып қуарып жүдеп, ылғи қабағы түйіліп, қайғы сызымен түксиіп алды. Жалғыздық, сорлылық кебін барлық пішінімен білдіретін болып еді.</p>
<p>...Қасымның малы ұстала бастады. Көк саулықтың мойнынан құшақтап жабысқан жолында Иса мен Қадишадан қабат таяқ жеді. Жылаған сайын тамақ бермейтін болды. Олардың балалары бірінен-бірі ерке болып шығып, Қасым қағаберісте қалатын болды. Қасымға таласа-тармаса күн көру керек болды. Малы ұсталғалы басында қайғыртып жылатып, кішкене сорлы жетімнің ішіне у болып жиналып жүрсе де, әрі-беріден соң ол қайғы бір бөлек қалды. Енді Қасым тамақты да жөндеп іше алмайтын болды. Жыламаса, әке-шешесі бар балалардан кезек тимейді. Оның үстіне олардың ересегінен таяқ та жей бастады. Қасымға бұдан соңғы бір қайғы – қозы бағу шықты. Аздан соң өзге балалар «тілазар, кәпір, бармайды» деген атпен құтылып кететін болып, Иса мен Қадишаның бейілді қабағына ырза болатын күйге келген Қасым тезек теретін болды. Малдан кешке келіп сүрініп-жығылғанда болмаса, Қасымға бостандық, еркіншілік жоқ еді. Кейде Иса өз балаларын: «Олардың малы жоқ, малдың иесі – Қасым», – деп қойып, олардың еріншектігіне өзі құрық беріп, Қасымның бейшаралығын ашық арамдықпен қақпай қылып та қойды. Бұл халдің барлығы сорлы жетім көңілінде күннен-күнге арылмастай у болып жиналды. Қасым енді барлық өзіне қарсы арналған арамдық, өгейлік мінезді қабақтан, жарты сөзден ұғатын болды. Күз күніндей жабырқап жүдеп, қабағы қатқан қайғыда...</p>
<p>Үнемі аштық, күтімсіздік, ауыр жұмыс қосылып, ойын шатастыра берді. Әжесі өлген соң, көңілінде тіршілігіне сүйсінгендей бір күн болған жоқ. Кішкентай Қасымның түсі де, көңілі де қартайып, жүдеп барады. Бұл уақытта Қадишаның қолы үйреніп алған таяғы күннен-күнге: «Жетім ит!», «Жаман неме!» – деп көзге шұқып, жиі-жиі тие бастады.</p>
<p>Бүгінгі Қасым жалғыз келе жатқан түннің алдында таңертеңнен кешке шейін Иса мен Қадиша буны үйіне жолатпай, ауылдан қуып жүріп сабап еді. Ақырғы рет кеш алдында күні бойы жылаумен үздігіп әлі біткен Қасым жетімдіктің барлық сорлылығына бойсұнған пішінімен Исаның үйін жағалап келе жатыр еді. Жаутаңдаған көзімен жылы шырай іздеп келе жатқанда, алдында бұрынғыдай зәрленіп тұрған Исаны көрді. Иса бұған «сен қарсы келдің» деген зілмен тағы да ұрмақшы болып қарсы жүгірді. Сол уақытта Қасым жаны күйіп шыдай алмай, жылап жүріп сөйлеп:</p>
<p>– Мені мұндай сорлы қылғандай не жазып едім?.. Жазығым – қуарып қалған жетімдігім бе? – деп, жерде жатқан үлкен тасты ала салып, төніп келіп қалған Исаны тізесінен періп кеп жіберіп, далаға қарай қаша жөнеліп еді.</p>
<p>Иса аузына келгенін айтып боқтап, аяғы мертігіп «бақ» етіп отырып қалды. Қасым сол бетімен тас лақтырып қуған балаларға жеткізбей, үлкен тауға қарай жөнеліп кеткен.</p>
<p>Ауылға енді қайта барса аямайтынын біліп, зарлай еңіреп, әжесі мен атасының атын атап шақырып келе жатқанда, бұрыннан ойлап жүрген бір көмескі ниеті есіне түсті, ол ниеті – қыстау маңындағы әке-шешелерінің зиратына бармақшы еді...</p>
<p>Тау асатын жолда жалғыз келе жатқан зар еңіреген жетім бала Қасымды алып келе жатқан хал – осы...</p>
<p class="src">(Мұхтар Әуезовтің «Жетім» әңгімесінен)</p>`;

/* ───────── Салалас түрлері ───────── */
const TYPES = [
  { n: 'Ыңғайлас', cj: 'және, әрі, да/де, та/те; жалғаулықсыз', ex: 'Мемлекет жетім балаларға баспана береді, <u>әрі</u> олардың білім алуына жағдай жасайды.' },
  { n: 'Қарсылықты', cj: 'бірақ, алайда, дегенмен, әйтсе де, сонда да, әйткенмен', ex: 'Қасым күні бойы жылады, <u>бірақ</u> оны ешкім жұбатпады.', q: 1 },
  { n: 'Себеп-салдар', cj: 'себебі, өйткені, сондықтан, сол себепті', ex: 'Бала құқығы заңмен қорғалады, <u>сондықтан</u> оны ешкім бұза алмайды.' },
  { n: 'Талғаулы', cj: 'не...не, немесе, я, яки, әлде', ex: '<u>Не</u> сенім телефонына хабарлас, <u>не</u> мұғаліміңе айт.' },
  { n: 'Кезектес', cj: 'бірде...бірде, біресе...біресе, кейде...кейде', ex: '<u>Бірде</u> ағасы ұрысады, <u>бірде</u> жеңгесі жазғырады.' },
  { n: 'Түсіндірмелі', cj: 'жалғаулықсыз; қос нүкте (:)', ex: 'Мемлекеттің мақсаты айқын<u>:</u> әр бала қамқорлықта өсуі керек.' },
  { n: 'Салыстырмалы', cj: 'ал', ex: 'Исаның балалары еркін ойнады, <u>ал</u> Қасым күні бойы қозы бақты.' }
];

/* ───────── Жұптық: сұрыптау ───────── */
const SORT = [
  ['Қасымның әке-шешесі қайтыс болды, сондықтан оны ағайыны Иса бауырына алды.', 'Себеп-салдар'],
  ['Иса жетімнің малын алды, бірақ оған мейірім көрсетпеді.', 'Қарсылықты'],
  ['Исаның балалары еркін ойнады, ал Қасым күні бойы қозы бақты.', 'Салыстырмалы'],
  ['Бірде Қадиша ұрсады, бірде Иса жазғырады.', 'Кезектес'],
  ['Күн ұясына батты, әрі ауылды қою қараңғылық басты.', 'Ыңғайлас'],
  ['Жетім бала жылап отыр: оның көңілін аулайтын ешкім жоқ.', 'Түсіндірмелі'],
  ['Не сенім телефонына қоңырау шал, не мұғаліміңе айт.', 'Талғаулы']
];

/* ───────── Бекіту ойыны ───────── */
const QUIZ = [
  { q: '«Қасым жылады, бірақ оны ешкім жұбатпады.» Салаластың қай түрі?', o: ['Ыңғайлас', 'Қарсылықты', 'Себеп-салдар', 'Талғаулы'], a: 1, why: '«бірақ» – қарсылықты жалғаулық.' },
  { q: 'Қай жалғаулық қарсылықты салаласқа тән?', o: ['және', 'сондықтан', 'алайда', 'немесе'], a: 2, why: 'бірақ, алайда, дегенмен, әйтсе де – қарсылықты жалғаулықтар.' },
  { q: '«Қасым жетім қалды, ___ ол үмітін үзбеді.» Бос орынға не қойылады?', o: ['сондықтан', 'дегенмен', 'өйткені', 'немесе'], a: 1, why: 'Екі ой бір-біріне қарама-қарсы: «дегенмен».' },
  { q: 'Жалғаулықсыз қарсылықты салаласта жалғаулық түсіріліп айтылса, қай тыныс белгісі қойылады?', o: ['Нүкте', 'Үтір мен сызықша', 'Қос нүкте', 'Леп белгісі'], a: 1, why: 'Мысалы: Шара уақытында өтті, – күткен нәтижеге қол жеткізе алмадық.' },
  { q: 'БҰҰ-ның Бала құқықтары туралы конвенциясы қай жылы қабылданды?', o: ['1989', '1994', '2002', '1991'], a: 0, why: '1989 жылы қабылданды, Қазақстан 1994 жылы бекітті.' },
  { q: 'Қазақстанда балалар мен отбасыға көмек көрсететін тегін сенім телефоны?', o: ['102', '111', '103', '112'], a: 1, why: '111 – отбасы, әйелдер және бала құқығын қорғау мәселелері жөніндегі байланыс орталығы.' },
  { q: '«Исаның балалары ойнады, ал Қасым қозы бақты.» Салаластың қай түрі?', o: ['Салыстырмалы', 'Кезектес', 'Түсіндірмелі', 'Ыңғайлас'], a: 0, why: '«ал» жалғаулығы екі жағдайды салыстырады.' },
  { q: 'Ата-анасының қамқорлығынсыз қалған баланы өз үйінде тәрбиелейтін отбасы қалай аталады?', o: ['Патронаттық отбасы', 'Көпбалалы отбасы', 'Жас отбасы', 'Ағайын'], a: 0, why: 'Патронаттық тәрбие – мемлекет бақылайтын қамқорлық түрі.' },
  { q: 'Адал азамат: сыныптасыңның біреуді мазақтап жүргенін көрдің. Не істейсің?', o: ['Үндемей өтіп кетемін', 'Мен де күлемін', 'Тоқтатуды сұрап, мұғалімге айтамын', 'Видеоға түсіремін'], a: 2, why: 'Әділдік пен жауапкершілік – әлсізді қорғау.' }
];

/* ───────── Беттер ───────── */
const STAGES = { a: 'Сабақтың басы · 10 мин', b: 'Сабақтың ортасы · 25 мин', c: 'Сабақтың соңы · 10 мин' };
const PAGES = [
 { id: 'basty', t: 'Басты бет', st: '', th: 'sky', cover: true, html: () => {
   const dt = new Date(), M = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
   return `<div class="cover-pg">
    <div class="book3d ${S.openedCover ? 'open' : ''}" id="book3d">
      <div class="pages-edge"></div>
      <div class="inner toc-in"><h3>Мазмұны</h3><ol>${PAGES.slice(1).map((p, i) => `<li><button data-go="${p.id}"><i>${i + 1}</i>${p.t}<span class="dots"></span></button></li>`).join('')}</ol></div>
      <div class="front" id="front" role="button" tabindex="0" aria-label="Кітапты ашу">
        <div class="face">
          <div class="subj">ҚАЗАҚ ТІЛІ</div><div class="grade">9-сынып · электронды сабақ</div>
          ${Art.ornament('#C9A227', 10)}
          <span class="par">§6</span>
          <h2>Бала құқықтарының қорғалуы</h2>
          ${Art.ornament('#C9A227', 10)}
          <div class="kids">${Art.kid({ girl: true, shirt: '#F47C9B', bow: '#FFD45E', w: 120 })}${Art.kid({ shirt: '#4FA3DF', cap: '#F5C542', w: 130 })}${Art.kid({ girl: true, shirt: '#8BC97F', hair: '#5A3520', bow: '#5BA8E0', w: 120 })}</div>
          <div class="hint">Ашу үшін мұқабаны басыңыз</div>
        </div><div class="back"></div>
      </div>
    </div>
    <div class="cover-side">
      <span class="badge blue">Қазақ тілі · 9-сынып · ${dt.getDate()} ${M[dt.getMonth()]}</span>
      <h1>Бала құқықтарының қорғалуы</h1>
      <div class="card"><h3>Оқу мақсаттары</h3>
        <p style="margin:0 0 8px;font-size:20px"><b>9.2.5.1</b> мәтінде көтерілген мәселеге оқырманның қарым-қатынасын анықтауға арналған талқылау сұрақтарын құрастыру;</p>
        <p style="margin:0;font-size:20px"><b>9.4.4.2</b> салалас құрмалас сөйлемдердің мағыналық түрлерін ажырата білу, түрлендіру.</p></div>
      ${adal('Сабақтың құндылығы', 'Заң мен тәртіп, әділдік, жауапкершілік.')}
      <div style="display:flex;gap:14px;flex-wrap:wrap">
        <button class="bigbtn" data-go="ahual">${ic.play} Сабақты бастау</button>
        <button class="bigbtn blue" id="openBook">${ic.book} Кітапты ашу</button>
      </div>
    </div></div>`; } },

 { id: 'ahual', t: 'Психологиялық ахуал: «Иә» ойыны', st: 'a', th: 'dawn', html: () => `
   ${head('Сабақтың басы · психологиялық ахуал', '«Иә» ойыны', '<span class="badge blue">2 минут</span>')}
   <p class="lead">Мұғалім сұрақ қояды – сынып бір ауыздан <b>«Иә!»</b> деп жауап беріп, бір рет қол шапалақтайды. Карточканы басыңыз.</p>
   <div class="yes-grid">${['Сабақтың мақсатына жетеміз бе?', 'Бүгінгі сабаққа белсене қатысамыз ба?', 'Көңіл-күйіміз жақсы бола ма?', 'Топтық, жұптық, өздік тапсырмаларды жүйелі орындаймыз ба?', 'Бір-бірімізге құрмет көрсетеміз бе?']
     .map((q, i) => `<button class="yes-card ${S.yes[i] ? 'on' : ''}" data-yes="${i}"><div class="in"><div class="f"><span class="n">${i + 1}</span>${q}</div><div class="b"><strong>Иә!</strong><span>${['Мақсатқа жетеміз', 'Белсендіміз', 'Көңіліміз көтеріңкі', 'Жүйелі жұмыс', 'Өзара құрмет'][i]}</span></div></div></button>`).join('')}</div>
   <div class="yes-total"><div class="suns">${S.yes.map(v => `<i class="${v ? 'on' : ''}"></i>`).join('')}</div>
     <b style="font-size:26px;color:var(--gold-d)" id="yesCount"></b>
     <button class="tb" id="yesReset" style="margin-left:auto">${ic.reset} Қайта ойнау</button></div>
   <div style="margin-top:20px">${adal('Құрмет', 'Әр «Иә» – сыныптастарыңа берген уәдең. Адал азамат уәдесінде тұрады.')}</div>` },

 { id: 'toptar', t: 'Топқа бөлу генераторы', st: 'a', th: 'dawn', html: () => `
   ${head('Сабақтың басы · ұйымдастыру', 'Топқа бөлу генераторы', `<button class="bigbtn" id="genGo" style="padding:12px 24px;font-size:22px">${ic.dice} ${S.groups ? 'Қайта бөлу' : 'Топқа бөлу'}</button>`)}
   <p class="lead" style="margin-top:0">Сабақта жоқ оқушының атын басыңыз – ол топқа кірмейді. Генератор қатысқан оқушыларды 3 топқа тең бөледі, ★ – топ жетекшісі.</p>
   <div class="names" id="names">${STUDENTS.map(n => `<button class="nm ${S.absent.includes(n) ? 'off' : ''}" data-nm="${esc(n)}">${esc(n)}</button>`).join('')}</div>
   <div class="groups" id="groups" style="margin-top:20px">${GROUPS.map((g, i) => `<div class="grp g${i}"><header>${g.icon()}<h3>«${g.name}»<small>${i + 1}-топ · ${g.note}</small></h3></header><ul id="g${i}">${(S.groups ? S.groups[i] : []).map(n => `<li class="${S.leads[i] === n ? 'lead' : ''}">${esc(n)}</li>`).join('')}</ul>${S.groups ? '' : '<p class="muted" style="font-size:19px;margin:0">«Топқа бөлу» батырмасын басыңыз</p>'}</div>`).join('')}</div>
   <p class="muted" style="font-size:19px;margin-top:10px">Топтар атауы «Адал азамат» құндылықтарынан алынды. Бөлінген топтар журналда да көрсетіледі.</p>` },

 { id: 'uy-jumysy', t: '1-тапсырма. Үй жұмысын өзектендіру', st: 'a', th: 'dawn', html: () => `
   ${head('1-тапсырма · үй жұмысын өзектендіру', '«Ыстық орындық» әдісі', ptsBadge('t1') + '<span class="badge blue">5 минут</span>')}
   <div class="row">
     <div class="col">
       <div class="card"><h3>Өткен үй жұмысы</h3><p style="margin:0">«Бала құқығы – басты құндылық», <b>7-тапсырма</b>.</p></div>
       <div class="card blue"><h3>Әдістің шарты</h3><ul class="clean">
         <li>Генератор «ыстық орындыққа» оқушыны таңдайды.</li>
         <li>Оқушы үй жұмысын оқып, негізгі ойын 1 минутта айтады.</li>
         <li>Сыныптастары оған 2–3 сұрақ қояды:</li></ul>
         <ul class="clean qlist" style="font-size:21px;color:var(--blue-d);font-weight:700">
         <li>Жұмысыңның негізгі ойы қандай?</li><li>Сен үшін қай құқық ең маңызды? Неліктен?</li><li>Жұмысыңда қандай салалас сөйлем қолдандың?</li></ul></div>
       ${adal('Адалдық', 'Үй жұмысын өз бетіңмен орындау – өз еңбегіңе адал болу.')}
     </div>
     <div class="col" style="flex:.9">
       <div class="card gold chair"><h3 style="margin:0">Ыстық орындыққа кім отырады?</h3>
         ${Art.kid({ shirt: '#F2A65A', w: 86, mood: 'wow' })}
         <div class="wheel-name" id="chairName">?</div>
         <button class="bigbtn" id="chairGo">${ic.dice} Таңдау</button></div>
       ${desc('t1')}
       <div>${toJr('t1')}</div>
     </div>
   </div>` },

 { id: 'beine', t: 'Бейнеролик: «Әр баланың құқығы бар»', st: 'a', th: 'sky', html: () => `
   ${head('Тақырыпқа шығу · тыңдалым', 'Бейнеролик: «Әр баланың құқығы бар»', '<span class="badge blue">1,5 минут</span>')}
   <div class="row">
     <div style="flex:1.55"><div class="video-wrap" style="position:relative"><video id="vid" controls preload="metadata" poster="assets/video/poster.jpg" src="assets/video/bala_quqygy.mp4"></video>
       <div id="vidErr" class="vid-err" hidden><b>Бейнеролик табылмады</b><p>Сайтты архивтің ішінен емес, архивті толық шығарып алып (<i>Извлечь все / Extract</i>), сол қалтадағы <b>index.html</b> файлынан ашыңыз.</p>
       <label class="bigbtn">${ic.play} Бейнеролик файлын таңдау<input type="file" accept="video/mp4,video/*" id="vidPick" hidden></label>
       <p class="muted" style="font-size:17px">Файл: assets/video/bala_quqygy.mp4</p></div></div></div>
     <div class="col">
       <div class="card blue"><h3>Көргеннен кейін</h3><ul class="clean">
         <li>Бейнеролик не туралы?</li><li>Қазақстанда бала құқығын қандай құжаттар қорғайды?</li><li>Сен үшін қай құқық ең маңызды? Неліктен?</li><li>Бүгінгі сабақтың тақырыбын болжаңдар.</li></ul></div>
       ${adal('Заң мен тәртіп', 'Құқығыңды білу – заңды құрметтеудің бастауы.')}
     </div>
   </div>` },

 { id: 'taqyryp', t: 'Тақырып пен мақсат', st: 'a', th: 'sky', html: () => `
   ${head('Сабақтың тақырыбы', 'Бала құқықтарының қорғалуы')}
   <div class="row">
     <div class="col">
       <div class="card"><h3>Оқу мақсаттары</h3>
         <p style="margin:0 0 10px"><span class="badge blue">9.2.5.1</span> Мәтінде көтерілген мәселеге оқырманның қарым-қатынасын анықтауға арналған талқылау сұрақтарын құрастыру.</p>
         <p style="margin:0"><span class="badge blue">9.4.4.2</span> Салалас құрмалас сөйлемдердің мағыналық түрлерін ажырата білу, түрлендіру.</p></div>
       ${adal('Сабақтың құндылығы', 'Заң мен тәртіп, әділдік, жауапкершілік – адал азаматтың белгісі. Бүгін біз оларды Қасымның тағдыры арқылы талқылаймыз.')}
     </div>
     <div class="col">
       <div class="card green"><h3>Табыс критерийлері</h3><ul class="clean">
         <li><b>Барлығы:</b> мәтіннің тақырыбы мен мәселесін анықтайды, салалас түрлерін ажыратады.</li>
         <li><b>Көпшілігі:</b> мәтін бойынша талқылау сұрақтарын құрастырып, жалғаулықты және жалғаулықсыз қарсылықты салалас жазады.</li>
         <li><b>Кейбірі:</b> салалас сөйлемді бір мағыналық түрден екіншісіне түрлендіріп, өз көзқарасын дәлелдейді.</li></ul></div>
       <div class="card gold"><h3>Бағалау: ${MAXSUM} балл</h3><p style="margin:0;font-size:21px">${TASKS.map(t => `${t.n} (${t.s.toLowerCase()}) – ${t.max} б`).join(' · ')}</p></div>
     </div>
   </div>` },

 { id: 'kitap', t: 'Кітаппен жұмыс: «Бала Қасымның тағдыры»', st: 'b', th: 'book', html: () => `
   ${head('Кітаппен жұмыс · оқулық, 100–102-беттер', '«Бала Қасымның тағдыры»', '<span class="badge blue">Оқылым · 6 минут</span>')}
   <div class="openbook">
     <div class="lp"><div class="booktext">${BOOKTEXT}</div></div>
     <div class="rp">
       <div class="ex"><span class="num">1</span><p><b>Ой қозғау.</b> Сендердің ойларыңша, елімізде ата-анасынан айырылған жетім балалардың құқықтары қалай қорғалады?</p></div>
       <div class="ex"><span class="num">3</span><p><b>Мәтінді оқып,</b> тақырыбын, құрылымын, тілдік ерекшелігін тыңдалым (бейнеролик) мәтінімен салыстыра талдаңдар.</p></div>
       <h3 style="font-size:24px;margin:16px 0 10px;color:var(--gold-d)">Сөздік</h3>
       <div class="vocab">
         <div><b>Қиянат</b> – әділетсіздік, біреудің ақысын жеу</div>
         <div><b>Ағайын</b> – туыс, жақын адамдар</div>
         <div><b>Ырысқақ</b> – сараң, тойымсыз</div>
         <div><b>Долы</b> – ашушаң, ызақор</div>
         <div><b>Қағаберіс</b> – назардан тыс, шет қалу</div>
         <div><b>Зират</b> – қайтыс болғандар жерленген орын</div></div>
       <div style="margin-top:16px">${adal('Әділдік', '«Жетімнің малына қиянат қылма!» – халықтың бұл аманатын Иса орындады ма?')}</div>
     </div>
   </div>` },

 { id: 'toptyq', t: '2-тапсырма. Топтық жұмыс', st: 'b', th: 'book', html: () => `
   ${head('2-тапсырма · топтық жұмыс · мәтінмен жұмыс', 'Мәтінді талдау: үш топ – үш қырынан', ptsBadge('t2') + timer(8))}
   <div class="gtasks">${[
     ['Мәтіннің <b>тақырыбы мен идеясын</b> анықтаңдар. Қасымның <b>қандай құқықтары бұзылды?</b> Мәтіннен 3 дәлел тауып, Бала құқықтары туралы заңмен байланыстырыңдар.', 'Иса мен Қадишаның әрекетіне әділ баға беріңдер.'],
     ['Мәтіннің <b>құрылымын</b> анықтаңдар: басталуы – дамуы – шарықтау шегі – шешімі. <b>Тілдік ерекшелігін</b> талдаңдар: теңеу, эпитет («зіл қара тастай», «күз күніндей жабырқап»).', 'Көркем мәтін мен бейнеролик мәтінін стилі бойынша Венн диаграммасымен салыстырыңдар.'],
     ['Мәтінде көтерілген мәселеге оқырманның <b>көзқарасын анықтайтын 4 талқылау сұрағын</b> құрастырыңдар: «Неліктен...?», «Егер ... болса...?», «Сіздіңше...?», «Автор не үшін...?»', 'Сұрақтарды басқа топтарға қойып, жауаптарын тыңдаңдар. Бүгін Қасымға кім көмектесер еді?']
   ].map((t, i) => `<div class="grp g${i}"><header>${GROUPS[i].icon()}<h3>«${GROUPS[i].name}»<small>${i + 1}-топ</small></h3></header>
       <p>${t[0]}</p><p style="color:var(--muted)">${t[1]}</p>
       <div class="members">${S.groups ? S.groups[i].map(esc).join(', ') : 'Топтар әлі бөлінбеді'}</div></div>`).join('')}</div>
   <div class="row" style="margin-top:18px">
     <div class="col">${desc('t2')}</div>
     <div class="col" style="flex:.85">
       <div class="card blue"><h3>Қорғау: «Еркін микрофон»</h3><p style="margin:0;font-size:21px">Әр топтан бір спикер «микрофонды» алып, 1 минутта тұжырым айтады (оқулық, 4-тапсырма). Қалған топтар толықтырады.</p></div>
       <div style="display:flex;gap:10px;flex-wrap:wrap">${toJr('t2')}<a class="dl local-only" href="pdf/Toptyq_jumys_paragy.pdf" target="_blank">${ic.pdf} Топ парақтары (PDF)</a></div>
       ${adal('Жауапкершілік', 'Топтағы әр мүше өз үлесін қосады, басқаның пікірін бөлмей тыңдайды.')}
     </div>
   </div>` },

 { id: 'erezhe', t: 'Жаңа білім: салаластың мағыналық түрлері', st: 'b', th: 'green', html: () => `
   ${head('Тілдік бағдар · 9.4.4.2', 'Салалас құрмалас сөйлемнің мағыналық түрлері')}
   <p class="lead" style="margin-top:0">Түрді басыңыз – мәтінге негізделген мысал шығады.</p>
   <div class="types">${TYPES.map((t, i) => `<button class="type ${t.q ? 'q' : ''}" data-ty="${i}"><h4>${t.n}</h4><div class="cj">${t.cj}</div></button>`).join('')}</div>
   <div class="exbox" id="exbox">Мысал осында шығады.</div>
   <div class="row" style="margin-top:18px">
     <div class="col"><div class="rule"><p><b style="color:#C84B4B">Қарсылықты салалас.</b> Құрамындағы жай сөйлемдердің біріндегі ой мен оқиға екіншісіндегі ой мен оқиғаға қарама-қарсы болып келеді. Жалғаулықтар арқылы да, іргелес тұрып та байланысады.</p>
       <p>Жай сөйлемдер антоним сөздерден немесе болымды-болымсыз формадағы сөздерден жасалады.</p>
       <p><b>Тыныс белгісі:</b> жалғаулықпен – <b>үтір</b>; жалғаулық түсіріліп айтылса – үтірден соң <b>сызықша</b>: <i>Жоспарланған шара уақытында өтті, – күткен нәтижеге қол жеткізе алмадық.</i></p></div></div>
     <div class="col" style="flex:.9"><table class="desc plain"><thead><tr><th>Жалғаулықсыз (іргелес)</th><th>Жалғаулықты</th></tr></thead>
       <tbody><tr><td><i>Біз ыңғай бермеп едік, – өлеңдер қоғадай жапырылды.</i></td><td><i>Алыстан әлдекімнің дауысы естілгендей болды, бірақ қай жақтан естілгенін шамалай алмадым.</i></td></tr></tbody></table>
       <p class="muted" style="font-size:18px">Оқулық, 102–103-беттердегі ереже.</p></div>
   </div>` },

 { id: 'juptyq', t: '3-тапсырма. Жұптық жұмыс', st: 'b', th: 'pair', html: () => `
   ${head('3-тапсырма · жұптық жұмыс · «Ойлан – жұптас – бөліс»', 'Ажырат та, құрастыр!', ptsBadge('t3') + timer(6))}
   <div class="row">
     <div style="flex:1.35" class="col">
       <div class="card" style="padding:16px 20px"><h3>А. Сөйлемнің мағыналық түрін анықтаңдар</h3>
         <div class="sort-list">${SORT.map((s, i) => `<div class="srt" data-i="${i}"><span class="k">${i + 1}</span><span class="s">${s[0]}</span>
           <select aria-label="${i + 1}-сөйлемнің түрі"><option value="">— түрін таңда —</option>${TYPES.map(t => `<option>${t.n}</option>`).join('')}</select></div>`).join('')}</div>
         <div style="display:flex;gap:12px;margin-top:12px"><button class="tb blue" id="sortCheck">Тексеру</button><button class="tb" id="sortReset">${ic.reset} Тазарту</button><b id="sortRes" style="align-self:center;font-size:22px;color:var(--green-d)"></b></div></div>
     </div>
     <div class="col">
       <div class="card blue"><h3>Ә. Оқулық, 5-тапсырма</h3><p style="margin:0;font-size:21px">Оқылым мәтінін пайдаланып, кестеге жалғаулықты және жалғаулықсыз қарсылықты салалас сөйлем жазыңдар.</p>
         <table class="desc plain" style="margin-top:8px"><thead><tr><th>Жалғаулықты</th><th>Жалғаулықсыз</th></tr></thead><tbody><tr><td style="height:56px"><i class="muted">Қасым ағасына көмектесті, бірақ...</i></td><td><i class="muted">Жұрт аманат етті, – Иса...</i></td></tr></tbody></table></div>
       ${desc('t3')}
       <div style="display:flex;gap:10px;flex-wrap:wrap">${toJr('t3')}<a class="dl local-only" href="pdf/Juptyq_jumys_paragy.pdf" target="_blank">${ic.pdf} Жұмыс парағы (PDF)</a></div>
       ${adal('Құрмет', 'Серігіңнің пікірін соңына дейін тыңда, жауапты бірге шығар.')}
     </div>
   </div>` },

 { id: 'jeke', t: '4-тапсырма. Жеке жұмыс', st: 'b', th: 'green', html: () => `
   ${head('4-тапсырма · жеке жұмыс', 'Сұрақ құрастыр, сөйлемді түрлендір', ptsBadge('t4') + timer(7))}
   <div class="row">
     <div class="col" style="flex:1.3">
       <div class="card"><h3><span class="badge blue">1</span> Талқылау сұрақтары · 9.2.5.1</h3>
         <p style="margin:0;font-size:22px">«Бала Қасымның тағдыры» мәтінінде көтерілген мәселеге оқырманның қарым-қатынасын анықтайтын <b>2 талқылау сұрағын</b> құрастыр.</p>
         <p class="muted" style="margin:6px 0 0;font-size:20px">Үлгі: «Неліктен жұрттың аманаты орындалмады деп ойлайсыз?»</p></div>
       <div class="card"><h3><span class="badge blue">2</span> Қарсылықты салаласқа айналдыр</h3>
         <ul class="clean" style="font-size:22px"><li>Қасым ағасына көмектесті. Ағасы оған жылы сөз айтпады.</li><li>Заң баланың құқығын қорғайды. Кейбір ересектер оны бұзады.</li><li>Қасым жетім қалды. Ол үмітін үзбеді. <i class="muted">(жалғаулықсыз нұсқасын да жаз)</i></li></ul></div>
       <div class="card"><h3><span class="badge blue">3</span> Басқа мағыналық түрге түрлендір</h3>
         <ul class="clean" style="font-size:22px"><li>Бала құқығын білді, сондықтан өзін қорғай алды. → <b>қарсылықты</b></li><li>Аян кітап оқыды, Алуа сурет салды. → <b>салыстырмалы</b></li></ul></div>
     </div>
     <div class="col">
       ${desc('t4')}
       <div style="display:flex;gap:10px;flex-wrap:wrap">${toJr('t4')}<a class="dl local-only" href="pdf/Jeke_jumys_paragy.pdf" target="_blank">${ic.pdf} Жұмыс парағы (PDF)</a></div>
       ${adal('Адалдық', 'Жеке жұмысты өз бетіңмен орында: көшірмей, өз ойыңды жаз.')}
     </div>
   </div>` },

 { id: 'bekitu', t: '5-тапсырма. Бекіту: «Алтын құмсағат»', st: 'c', th: 'gold', html: () => `
   ${head('5-тапсырма · бекіту ойыны', '«Алтын құмсағат»', ptsBadge('t5'))}
   <p class="lead" style="margin-top:0">Топтар кезекпен алтын карточка таңдайды. Құмсағат – 30 секунд. Дұрыс жауап – топқа бір алтын тиын.</p>
   <div class="game">
     <div class="cards9">${QUIZ.map((q, i) => `<button class="gc ${S.game.used.includes(i) ? 'used' : ''}" data-q="${i}">${S.game.used.includes(i) ? 'ашылды' : i + 1}</button>`).join('')}</div>
     <div class="board">${GROUPS.map((g, i) => `<div class="team g${i}"><b>«${g.name}»</b><button data-coin="${i}" data-d="-1" aria-label="азайту">–</button><span class="coins" id="coin${i}">${S.game.coins[i]}</span><button data-coin="${i}" data-d="1" aria-label="қосу">+</button></div>`).join('')}
       ${desc('t5')}
       <div style="display:flex;gap:10px;flex-wrap:wrap">${toJr('t5')}<button class="tb" id="gameReset">${ic.reset} Ойынды жаңарту</button></div>
       ${adal('Адал ойын', 'Жеңіс – әділ ойында. Қарсыласыңды құрметте.')}
     </div>
   </div>` },

 { id: 'refleksiya', t: 'Рефлексия: «Құқық бәйтерегі»', st: 'c', th: 'green', html: () => `
   ${head('Кері байланыс', 'Рефлексия: «Құқық бәйтерегі»')}
   <div class="row">
     <div class="tree-wrap" id="tree">${treeSvg()}</div>
     <div class="col">
       <div class="card"><h3>1. Жапырағыңды таңда</h3><div class="legend" id="legend">
         <button class="l0 sel" data-lv="0">Бәрін түсіндім, басқаға түсіндіре аламын</button>
         <button class="l1" data-lv="1">Түсіндім, бірақ сұрағым бар</button>
         <button class="l2" data-lv="2">Әлі де көмек керек</button></div></div>
       <div class="card"><h3>2. Атыңды бас – жапырақ бәйтерекке қонады</h3><div class="who" id="who">${present().map(n => `<button class="${S.leaves[n] != null ? 'done' : ''}" data-lf="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>
       <div class="card gold"><h3>3. Қарсылықты салаласпен аяқта</h3><p style="margin:0;font-size:23px"><i>«Бүгін мен ... білдім, <b>бірақ</b> ...»</i><br><i>«Қасымның тағдыры мені ойландырды, <b>алайда</b> ...»</i></p></div>
     </div>
   </div>` },

 { id: 'uy-tapsyrma', t: 'Үй жұмысы', st: 'c', th: 'sky', html: () => `
   ${head('Үйге тапсырма · оқулық, 8-тапсырма', 'Аргументті эссе: «Егемен ел аясындағы менің құқықтарым»', '<span class="badge">150–160 сөз</span>')}
   <div class="essay-steps">${[['Кіріспе', 'Тезис: өз көзқарасыңды бір сөйлеммен айт.'], ['1-дәлел', 'Заңнан немесе өмірден мысал келтір.'], ['2-дәлел', 'Қасымның тағдырымен салыстыр.'], ['Қорытынды', 'Құқық пен міндеттің бірлігін түйінде.']].map(s => `<div class="step"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
   <div class="row" style="margin-top:20px">
     <div class="col"><div class="card blue"><h3>Талаптар</h3><ul class="clean"><li>Кемінде <b>2 қарсылықты салалас</b> (жалғаулықты және жалғаулықсыз) қолдан.</li><li>Бір салалас сөйлемнің түрін жақшада көрсет.</li><li>Мәтінде «Бала құқықтары туралы» заңға сілтеме болсын.</li></ul></div></div>
     <div class="col">${adal('Адал азамат', 'Эссеңді «Мен заңды құрметтеймін, өйткені...» деген ойға құрып көр.')}
       <div class="card" style="text-align:center">${Art.kid({ girl: true, shirt: '#8BC97F', hair: '#5A3520', bow: '#5BA8E0', w: 110 })}${Art.kid({ shirt: '#4FA3DF', cap: '#F5C542', w: 115 })}<p style="margin:6px 0 0;font-weight:800;color:var(--blue-d)">Сабаққа белсене қатысқандарыңа рақмет!</p></div></div>
   </div>` },

 { id: 'qorytyndy', t: 'Сабақ қорытындысы: электронды журнал', st: 'c', th: 'gold', html: () => `
   ${head('Бағалау', 'Электронды журнал: сабақ нәтижесі')}
   <div id="jrInline"></div>` }
];

/* ───────── Бәйтерек ───────── */
const LEAF_POS = [[250, 30], [140, 60], [370, 60], [60, 110], [450, 110], [210, 105], [320, 145], [110, 165], [420, 170], [20, 210], [480, 215], [230, 195], [330, 235], [90, 255], [420, 260], [180, 290], [300, 300], [10, 310], [470, 310]];
function treeSvg() {
  const names = present().filter(n => S.leaves[n] != null);
  return `<svg class="tree" viewBox="0 0 640 600" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="crown" cx="45%" cy="35%" r="65%"><stop offset="0" stop-color="#D7F0C9"/><stop offset="1" stop-color="#9CCB9A"/></radialGradient>
    <linearGradient id="trunk" x1="0" x2="1"><stop offset="0" stop-color="#C9A227"/><stop offset=".5" stop-color="#F2D57E"/><stop offset="1" stop-color="#A97E15"/></linearGradient></defs>
    <ellipse cx="320" cy="580" rx="230" ry="16" fill="#000" opacity=".08"/>
    <path d="M300 580 L306 330 Q270 300 230 290 L240 280 Q282 288 310 312 L312 250 L330 250 L332 312 Q360 288 402 280 L412 290 Q372 300 336 330 L342 580Z" fill="url(#trunk)"/>
    <ellipse cx="320" cy="190" rx="300" ry="185" fill="url(#crown)" opacity=".85"/>
    <circle cx="320" cy="90" r="34" fill="#FFE18A" stroke="#C9A227" stroke-width="5"/><circle cx="320" cy="90" r="16" fill="#FFF6D6"/>
  </svg>${names.map((n, i) => { const p = LEAF_POS[i % LEAF_POS.length]; return `<span class="leaf l${S.leaves[n]}" style="left:${p[0]}px;top:${p[1] + 20}px">${esc(n)}</span>`; }).join('')}`;
}

/* ───────── Фон қабаттары ───────── */
function bgLayers() {
  const d = new Date(), M = ['ҚАҢТАР','АҚПАН','НАУРЫЗ','СӘУІР','МАМЫР','МАУСЫМ','ШІЛДЕ','ТАМЫЗ','ҚЫРКҮЙЕК','ҚАЗАН','ҚАРАША','ЖЕЛТОҚСАН'], W = ['жексенбі','дүйсенбі','сейсенбі','сәрсенбі','бейсенбі','жұма','сенбі'];
  const clock = `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#FFF8E1" stroke="#C9A227" stroke-width="6"/>${Array.from({ length: 12 }, (_, i) => `<rect x="58" y="10" width="4" height="10" rx="2" fill="#C9A227" transform="rotate(${i * 30} 60 60)"/>`).join('')}
    <rect class="clock-h" x="57" y="30" width="6" height="32" rx="3" fill="#2F6E9E" style="animation:spin 120s linear infinite"/><rect class="clock-h" x="58.5" y="16" width="3" height="46" rx="2" fill="#C84B4B" style="animation:spin 10s linear infinite"/><circle cx="60" cy="60" r="6" fill="#C9A227"/></svg>`;
  const cal = `<svg viewBox="0 0 120 130"><rect x="6" y="14" width="108" height="110" rx="14" fill="#fff" stroke="#E3BE55" stroke-width="4"/><path d="M6 28 Q6 14 20 14 H100 Q114 14 114 28 V44 H6Z" fill="#E25A5A"/><rect x="28" y="4" width="8" height="22" rx="4" fill="#C9A227"/><rect x="84" y="4" width="8" height="22" rx="4" fill="#C9A227"/>
    <text x="60" y="38" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#fff">${M[d.getMonth()]}</text><text x="60" y="94" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="48" fill="#2F6E9E">${d.getDate()}</text><text x="60" y="114" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="13" fill="#8A6A12">${W[d.getDay()]}</text></svg>`;
  const stars = `<svg viewBox="0 0 800 780">${Array.from({ length: 26 }, (_, i) => { const x = 420 + ((i * 137) % 370), y = 20 + ((i * 89) % 700); return `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#fff"/>`; }).join('')}</svg>`;
  const moon = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#FFF3C4"/><circle cx="66" cy="40" r="36" fill="#C9DDF2"/></svg>`;
  const hills = `<svg viewBox="0 0 1600 110" preserveAspectRatio="none"><path d="M0 110 V60 Q200 10 420 50 T860 40 T1300 50 T1600 30 V110Z" fill="#B7DDA8"/><path d="M0 110 V85 Q300 50 640 80 T1280 70 T1600 80 V110Z" fill="#94C786"/></svg>`;
  const clouds = `<svg viewBox="0 0 1600 200"><g fill="#fff"><ellipse cx="200" cy="80" rx="90" ry="34"/><ellipse cx="250" cy="60" rx="60" ry="40"/><ellipse cx="1300" cy="110" rx="110" ry="36"/><ellipse cx="1350" cy="86" rx="64" ry="42"/><ellipse cx="760" cy="40" rx="70" ry="24"/></g></svg>`;
  return {
    dawn: `<div class="deco sunrays">${I.sun()}</div><div class="deco clock">${clock}</div>`,
    sky: `<div class="deco clouds">${clouds}</div><div class="deco leaves">${hills}</div>`,
    book: `<div class="deco bookbig">${I.book()}</div><div class="deco calendar">${cal}</div>`,
    pair: `<div class="deco stars">${stars}</div><div class="deco daysun">${I.sun()}</div><div class="deco moon">${moon}</div>`,
    green: `<div class="deco leaves">${hills}</div>`,
    gold: `<div class="deco hourglass">${I.hourglass()}</div>`
  };
}

/* ───────── Негізгі қаңқа ───────── */
const app = $('#app');
app.innerHTML = `
 <div id="bg">${Object.entries(bgLayers()).map(([k, v]) => `<div class="layer th-${k}" data-th="${k}">${v}</div>`).join('')}</div>
 <header id="bar">
   <div class="logo"><b>§6</b><span>Қазақ тілі · 9</span></div>
   <button class="tb" id="bToc">${ic.menu} Мазмұн</button>
   <div class="ttl" id="ttl"></div>
   <button class="tb" id="bPrev">${ic.prev} Артқа</button>
   <button class="tb blue" id="bNext">Келесі ${ic.next}</button>
   <button class="tb" id="bHome">${ic.home} Басты бет</button>
   <button class="tb" id="bFull">${ic.full} Толық экран</button>
   <button class="tb gold" id="bJr">${ic.jr} Журнал</button>
 </header>
 <main id="pages"></main>
 <footer id="foot"><span class="stagelbl" id="stg"></span><div class="prog"><i id="prog"></i></div><span id="pnum"></span></footer>
 <nav id="toc" aria-label="Мазмұн"></nav><div id="shade"></div>
 <section id="jr" aria-label="Электронды журнал"></section>
 <div class="modal" id="modal"><div class="box" id="mbox"></div></div>
 <div class="toast" id="toast"></div>`;

function fit() {
  const s = Math.min(innerWidth / 1600, innerHeight / 900);
  app.style.transform = `translate(${(innerWidth - 1600 * s) / 2}px,${(innerHeight - 900 * s) / 2}px) scale(${s})`;
}
addEventListener('resize', fit); fit();

const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200); };

/* ───────── Навигация ───────── */
let cur = -1, busy = false;
function renderToc() {
  let last = null;
  $('#toc').innerHTML = PAGES.map((p, i) => {
    let h = '';
    if (p.st !== last && p.st) { h = `<h3>${STAGES[p.st]}</h3>`; } last = p.st;
    return h + `<button data-go="${p.id}" class="${i === cur ? 'cur' : ''}"><i>${i || '⌂'}</i>${p.t}</button>`;
  }).join('');
}
function go(idx, dir) {
  idx = Math.max(0, Math.min(PAGES.length - 1, idx));
  if (idx === cur || busy) return;
  const p = PAGES[idx], old = $('.pg:not(.out-next):not(.out-prev)', $('#pages'));
  dir = dir || (idx > cur ? 1 : -1);
  const el = document.createElement('section');
  el.className = 'pg' + (p.cover ? ' cover' : '');
  el.dataset.id = p.id;
  el.innerHTML = p.html();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (old && !reduce) {
    busy = true;
    if (dir > 0) { $('#pages').append(el); old.classList.add('out-next'); el.classList.add('in-next'); }
    else { $('#pages').append(el); old.classList.add('out-prev'); el.classList.add('in-prev'); }
    setTimeout(() => { old.remove(); el.classList.remove('in-next', 'in-prev'); busy = false; }, 640);
  } else { old && old.remove(); $('#pages').append(el); }
  cur = idx;
  $$('#bg .layer').forEach(l => l.classList.toggle('on', l.dataset.th === p.th));
  $('#ttl').textContent = p.t;
  $('#stg').textContent = p.st ? STAGES[p.st] : 'Басты бет';
  $('#pnum').textContent = `${idx} / ${PAGES.length - 1}`;
  $('#prog').style.width = (idx / (PAGES.length - 1) * 100) + '%';
  $('#bPrev').disabled = idx === 0; $('#bNext').disabled = idx === PAGES.length - 1;
  if (location.hash.slice(1) !== p.id) history.replaceState(null, '', '#' + p.id);
  renderToc(); closeToc();
  init(el, p.id);
}
const goId = id => { const i = PAGES.findIndex(p => p.id === id); if (i >= 0) go(i); };
const openToc = () => { jrClose(); $('#toc').classList.add('show'); $('#shade').classList.add('show'); };
const closeToc = () => { $('#toc').classList.remove('show'); $('#shade').classList.remove('show'); };

$('#bPrev').onclick = () => go(cur - 1, -1);
$('#bNext').onclick = () => go(cur + 1, 1);
$('#bHome').onclick = () => go(0, -1);
$('#bToc').onclick = () => $('#toc').classList.contains('show') ? closeToc() : openToc();
$('#shade').onclick = () => { closeToc(); jrClose(); };
$('#bFull').onclick = async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { toast('Толық экран бұл терезеде рұқсат етілмеген: F11 пернесін басыңыз'); }
};
$('#bJr').onclick = () => $('#jr').classList.contains('show') ? jrClose() : jrOpen();
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { goId(g.dataset.go); return; }
  const j = e.target.closest('[data-jr]'); if (j) jrOpen(j.dataset.jr);
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea,select') || $('#modal').classList.contains('show')) return;
  if (['ArrowRight', 'PageDown'].includes(e.key)) go(cur + 1, 1);
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(cur - 1, -1);
  else if (e.key === 'Home') go(0, -1);
  else if (e.key === 'Escape') { closeToc(); jrClose(); }
  else if (e.key.toLowerCase() === 'f' && !e.ctrlKey) $('#bFull').click();
});
addEventListener('hashchange', () => { const i = PAGES.findIndex(p => p.id === location.hash.slice(1)); if (i >= 0 && i !== cur) go(i); });

/* ───────── Бет ішіндегі интерактив ───────── */
function init(el, id) {
  $$('.timer', el).forEach(initTimer);
  if (id === 'basty') {
    const open = () => { $('#book3d', el).classList.add('open'); S.openedCover = true; save(); };
    $('#front', el).onclick = open;
    $('#front', el).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') open(); };
    $('#openBook', el).onclick = open;
  }
  if (id === 'ahual') {
    const upd = () => { const n = S.yes.filter(Boolean).length; $('#yesCount', el).textContent = n === 5 ? '5 «Иә!» – сабақты бастаймыз!' : `${n} / 5 «Иә!»`; $$('.suns i', el).forEach((s, i) => s.classList.toggle('on', !!S.yes[i])); };
    $$('[data-yes]', el).forEach(b => b.onclick = () => { const i = +b.dataset.yes; S.yes[i] = S.yes[i] ? 0 : 1; b.classList.toggle('on', !!S.yes[i]); save(); upd(); });
    $('#yesReset', el).onclick = () => { S.yes = [0, 0, 0, 0, 0]; save(); $$('[data-yes]', el).forEach(b => b.classList.remove('on')); upd(); };
    upd();
  }
  if (id === 'toptar') {
    $$('[data-nm]', el).forEach(b => b.onclick = () => {
      const n = b.dataset.nm; S.absent = S.absent.includes(n) ? S.absent.filter(x => x !== n) : [...S.absent, n];
      b.classList.toggle('off'); save(); jrRefresh();
    });
    $('#genGo', el).onclick = () => {
      const ppl = present(); if (ppl.length < 3) { toast('Кемінде 3 оқушы керек'); return; }
      $$('.nm:not(.off)', el).forEach(b => b.classList.add('fly'));
      $$('.grp ul', el).forEach(u => u.innerHTML = ''); $$('.grp p', el).forEach(p => p.remove());
      setTimeout(() => {
        const sh = [...ppl]; for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
        S.groups = [[], [], []]; sh.forEach((n, i) => S.groups[i % 3].push(n)); S.leads = S.groups.map(g => g[0]); save();
        $$('.nm', el).forEach(b => b.classList.remove('fly'));
        let k = 0; const maxLen = Math.max(...S.groups.map(g => g.length));
        for (let r = 0; r < maxLen; r++) S.groups.forEach((g, gi) => { if (g[r]) { const li = document.createElement('li'); li.textContent = g[r]; if (r === 0) li.className = 'lead'; li.style.animationDelay = (k++ * 0.09) + 's'; $('#g' + gi, el).append(li); } });
        $('#genGo', el).innerHTML = `${ic.dice} Қайта бөлу`; jrRefresh();
      }, 1300);
    };
  }
  if (id === 'uy-jumysy') {
    $('#chairGo', el).onclick = () => {
      const ppl = present(), box = $('#chairName', el); if (!ppl.length) return;
      box.classList.add('spin'); let n = 0;
      const h = setInterval(() => { box.textContent = ppl[Math.floor(Math.random() * ppl.length)]; if (++n > 18) { clearInterval(h); box.classList.remove('spin'); } }, 90);
    };
  }
  if (id === 'beine') {
    const v = $('#vid', el), err = $('#vidErr', el);
    const fail = () => { err.hidden = false; };
    v.addEventListener('error', fail);
    v.querySelector && setTimeout(() => { if (v.error || v.networkState === 3) fail(); }, 1500);
    $('#vidPick', el).onchange = e => { const f = e.target.files[0]; if (!f) return; v.src = URL.createObjectURL(f); v.removeAttribute('poster'); err.hidden = true; v.play().catch(() => {}); };
  }
  if (id === 'erezhe') {
    $$('[data-ty]', el).forEach(b => b.onclick = () => { $$('[data-ty]', el).forEach(x => x.classList.remove('on')); b.classList.add('on'); const t = TYPES[+b.dataset.ty]; $('#exbox', el).innerHTML = `<b style="color:var(--blue-d)">${t.n}:</b> ${t.ex}`; });
  }
  if (id === 'juptyq') {
    $('#sortCheck', el).onclick = () => {
      let ok = 0; $$('.srt', el).forEach(r => { const v = $('select', r).value, good = v === SORT[+r.dataset.i][1]; r.classList.toggle('ok', good); r.classList.toggle('bad', !!v && !good); if (good) ok++; });
      $('#sortRes', el).textContent = `${ok} / ${SORT.length} дұрыс`;
    };
    $('#sortReset', el).onclick = () => { $$('.srt', el).forEach(r => { r.classList.remove('ok', 'bad'); $('select', r).value = ''; }); $('#sortRes', el).textContent = ''; };
  }
  if (id === 'bekitu') {
    $$('[data-q]', el).forEach(b => b.onclick = () => openQ(+b.dataset.q, el));
    $$('[data-coin]', el).forEach(b => b.onclick = () => { const i = +b.dataset.coin; S.game.coins[i] = Math.max(0, S.game.coins[i] + +b.dataset.d); $('#coin' + i, el).textContent = S.game.coins[i]; save(); });
    $('#gameReset', el).onclick = () => { S.game = { used: [], coins: [0, 0, 0] }; save(); go(cur - 1, -1); setTimeout(() => go(cur + 1, 1), 700); };
  }
  if (id === 'refleksiya') {
    let lv = 0;
    $$('[data-lv]', el).forEach(b => b.onclick = () => { lv = +b.dataset.lv; $$('[data-lv]', el).forEach(x => x.classList.toggle('sel', x === b)); });
    $$('[data-lf]', el).forEach(b => b.onclick = () => { const n = b.dataset.lf; if (S.leaves[n] === lv) delete S.leaves[n]; else S.leaves[n] = lv; save(); b.classList.toggle('done', S.leaves[n] != null); $('#tree', el).innerHTML = treeSvg(); });
  }
  if (id === 'qorytyndy') renderJournal($('#jrInline', el), true);
}

function initTimer(t) {
  const min = +t.dataset.min, tm = $('.tm', t), go = $('[data-a=go]', t);
  let left = min * 60, h = null;
  const show = () => tm.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  go.onclick = () => {
    if (h) { clearInterval(h); h = null; go.innerHTML = ic.play; return; }
    go.innerHTML = ic.pause;
    h = setInterval(() => { if (!t.isConnected) return clearInterval(h); left--; show(); if (left <= 0) { clearInterval(h); h = null; t.classList.add('done'); go.innerHTML = ic.play; } }, 1000);
  };
  $('[data-a=rs]', t).onclick = () => { clearInterval(h); h = null; left = min * 60; t.classList.remove('done'); go.innerHTML = ic.play; show(); };
}

/* ───────── Бекіту: сұрақ терезесі ───────── */
function openQ(i, pageEl) {
  const q = QUIZ[i], m = $('#modal'), box = $('#mbox');
  box.innerHTML = `<div class="qhead"><div class="hg" id="hg" style="--dur:30s">${I.hourglass()}</div><div class="qtext">${i + 1}. ${q.q}</div></div>
    <div class="qtime" id="qtime">30</div>
    <div class="opts">${q.o.map((o, k) => `<button class="opt" data-k="${k}">${'АӘБВ'[k]}) ${o}</button>`).join('')}</div>
    <p id="why" style="font-size:24px;font-weight:700;min-height:36px;margin:18px 0 0"></p>
    <div style="display:flex;justify-content:flex-end;gap:12px;margin-top:10px"><button class="bigbtn blue" id="qClose">Жабу</button></div>`;
  m.classList.add('show');
  let left = 30; const h = setInterval(() => { left--; $('#qtime').textContent = left; if (left <= 0) { clearInterval(h); $('#qtime').textContent = 'Уақыт бітті!'; } }, 1000);
  $$('.opt', box).forEach(b => b.onclick = () => {
    clearInterval(h); $('#hg').classList.add('stop');
    const k = +b.dataset.k; $$('.opt', box).forEach(x => x.disabled = true);
    $$('.opt', box)[q.a].classList.add('ok'); if (k !== q.a) b.classList.add('bad');
    $('#why').innerHTML = (k === q.a ? '<b style="color:#3F8A4E">Дұрыс! Топқа алтын тиын.</b> ' : '<b style="color:#C84B4B">Қате.</b> ') + q.why;
  });
  $('#qClose').onclick = () => {
    clearInterval(h); m.classList.remove('show');
    if (!S.game.used.includes(i)) { S.game.used.push(i); save(); }
    const c = $(`[data-q="${i}"]`, pageEl); if (c) { c.classList.add('used'); c.textContent = 'ашылды'; }
  };
}

/* ───────── Электронды журнал ───────── */
let hlCol = null;
function renderJournal(box, inline) {
  const rows = STUDENTS.map((n, i) => {
    const g = groupOf(n), [lv, lc] = level(n), ab = S.absent.includes(n);
    return `<tr class="${ab ? 'abs' : ''}" data-n="${esc(n)}"><td>${i + 1}</td><td class="nm2">${esc(n)}</td>
      <td><input type="checkbox" ${ab ? '' : 'checked'} data-pr aria-label="${esc(n)} қатысты" style="width:22px;height:22px"></td>
      <td>${g >= 0 ? `<span class="gtag g${g}">${GROUPS[g].name}</span>` : '—'}</td>
      ${TASKS.map(t => `<td class="${hlCol === t.k ? 'hl' : ''}"><span class="pts">${Array.from({ length: t.max + 1 }, (_, v) => `<button data-k="${t.k}" data-v="${v}" class="${sc(n, t.k) === v ? 'on' : ''}">${v}</button>`).join('')}</span></td>`).join('')}
      <td class="tot">${anyScore(n) ? total(n) : ''}</td><td><span class="lvl ${lc}">${lv}</span></td></tr>`;
  }).join('');
  box.innerHTML = `
   <div class="jhead">${inline ? '' : `<h2>Электронды журнал</h2>`}
     <button class="tb blue" data-x="copy">${ic.copy} Көшіру (Excel / Күнделік)</button>
     ${inFrame ? '' : `<button class="tb" data-x="csv">CSV жүктеу</button><button class="tb" data-x="print">Басып шығару</button>`}
     <button class="tb" data-x="clear">Тазарту</button>
     ${inline ? '' : `<button class="tb gold" data-x="close">Жабу ✕</button>`}</div>
   <div class="gquick">Топтық бағаны бір басумен қою (2-тапсырма):
     ${GROUPS.map((g, i) => `<span><span class="gtag g${i}">«${g.name}»</span><span class="pts">${[0, 1, 2, 3].map(v => `<button data-gq="${i}" data-v="${v}">${v}</button>`).join('')}</span></span>`).join('')}</div>
   <div class="jwrap" style="${inline ? 'max-height:600px' : ''}"><table class="jt"><thead><tr><th>№</th><th style="text-align:left">Оқушы</th><th>Қатысты</th><th>Топ</th>
     ${TASKS.map(t => `<th class="${hlCol === t.k ? 'hl' : ''}">${t.n}<small>${t.s} · ${t.max} б</small></th>`).join('')}<th>Жиыны<small>${MAXSUM} б</small></th><th>Деңгей</th></tr></thead><tbody>${rows}</tbody></table></div>
   <div class="jfoot"><span>Баллдар осы браузерде сақталады: бет ауысқанда, жаңартқанда жойылмайды.</span><span>9–10 б – «5», 7–8 б – «4», 5–6 б – «3», 0–4 б – «2»</span></div>
   <div id="copyFallback"></div>`;
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) {
      const n = b.closest('tr').dataset.n, k = b.dataset.k, v = +b.dataset.v;
      S.scores[n] = S.scores[n] || {}; if (S.scores[n][k] === v) delete S.scores[n][k]; else S.scores[n][k] = v; save(); jrRefresh(); return;
    }
    if (b.dataset.gq) {
      if (!S.groups) { toast('Алдымен топқа бөліңіз'); return; }
      S.groups[+b.dataset.gq].forEach(n => { if (!S.absent.includes(n)) { S.scores[n] = S.scores[n] || {}; S.scores[n].t2 = +b.dataset.v; } }); save(); jrRefresh(); toast(`«${GROUPS[+b.dataset.gq].name}» тобына ${b.dataset.v} балл қойылды`); return;
    }
    const x = b.dataset.x;
    if (x === 'close') jrClose();
    if (x === 'copy') copyResults(box);
    if (x === 'csv') downloadCsv();
    if (x === 'print') { jrOpen(); setTimeout(() => window.print(), 500); }
    if (x === 'clear') confirmBox('Барлық баллды өшіресіз бе? Топтар мен қатысу сақталады.', () => { S.scores = {}; save(); jrRefresh(); });
  };
  box.onchange = e => {
    if (!e.target.matches('[data-pr]')) return;
    const n = e.target.closest('tr').dataset.n;
    S.absent = e.target.checked ? S.absent.filter(x => x !== n) : [...S.absent, n]; save(); jrRefresh();
  };
}
function jrRefresh() {
  if ($('#jr').classList.contains('show')) { const sc0 = $('#jr .jwrap')?.scrollTop; renderJournal($('#jr'), false); if (sc0) $('#jr .jwrap').scrollTop = sc0; }
  const inl = $('#jrInline'); if (inl) { const sc1 = $('.jwrap', inl)?.scrollTop; renderJournal(inl, true); if (sc1) $('.jwrap', inl).scrollTop = sc1; }
}
function jrOpen(k) { hlCol = k || null; closeToc(); renderJournal($('#jr'), false); $('#jr').classList.add('show'); }
function jrClose() { $('#jr').classList.remove('show'); hlCol = null; }
function table() {
  const hdr = ['№', 'Оқушы', 'Қатысу', 'Топ', ...TASKS.map(t => `${t.n} (${t.s}, ${t.max} б)`), `Жиыны (${MAXSUM} б)`, 'Деңгей'];
  const rows = STUDENTS.map((n, i) => { const g = groupOf(n); return [i + 1, n, S.absent.includes(n) ? 'жоқ' : 'бар', g >= 0 ? GROUPS[g].name : '', ...TASKS.map(t => sc(n, t.k) ?? ''), anyScore(n) ? total(n) : '', level(n)[0]]; });
  return [hdr, ...rows];
}
async function copyResults(box) {
  const d = new Date();
  const tsv = `Қазақ тілі, 9-сынып. §6 Бала құқықтарының қорғалуы. ${d.toLocaleDateString('kk-KZ')}\n` + table().map(r => r.join('\t')).join('\n');
  try { await navigator.clipboard.writeText(tsv); toast('Көшірілді! Excel-ге немесе құжатқа қойыңыз (Ctrl+V)'); }
  catch { const f = $('#copyFallback', box); f.innerHTML = `<p style="font-size:17px;margin:8px 0 0">Көшіру рұқсат етілмеді. Мәтінді белгілеп, Ctrl+C басыңыз:</p><textarea class="copybox" readonly>${esc(tsv)}</textarea>`; $('textarea', f).select(); }
}
function downloadCsv() {
  try {
    const csv = '﻿' + table().map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'jurnal_bala_quqygy.csv'; document.body.append(a); a.click(); a.remove();
  } catch { toast('Жүктеу мүмкін болмады – «Көшіру» батырмасын қолданыңыз'); }
}
function confirmBox(msg, yes) {
  const m = $('#modal'); $('#mbox').innerHTML = `<p style="font-size:28px;font-weight:800">${msg}</p><div style="display:flex;gap:14px;justify-content:flex-end"><button class="bigbtn blue" id="cNo">Жоқ</button><button class="bigbtn" id="cYes">Иә, өшіру</button></div>`;
  m.classList.add('show'); $('#cNo').onclick = () => m.classList.remove('show'); $('#cYes').onclick = () => { m.classList.remove('show'); yes(); };
}

/* ───────── Бастау ───────── */
const start = PAGES.findIndex(p => p.id === location.hash.slice(1));
go(start >= 0 ? start : 0);
}
