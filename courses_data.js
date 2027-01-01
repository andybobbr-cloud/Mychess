window.LANGS = Array.of(
  Array.of('ru','Русский'),Array.of('by','Беларуская'),Array.of('sby','Старабеларуская'),Array.of('ru1917','Русскій (1917)'),Array.of('pirate','Пиратский'),
  Array.of('en','English (UK)'),Array.of('us','English (US)'),Array.of('ca','English (CA)'),Array.of('es','Español'),Array.of('mx','Español (MX)'),Array.of('pt','Português'),
  Array.of('ar','العربية'),Array.of('he','עברית'),Array.of('de','Deutsch'),Array.of('fr','Français'),Array.of('it','Italiano'),Array.of('nl','Nederlands'),
  Array.of('pl','Polski'),Array.of('uk','Українська'),Array.of('lt','Lietuvių'),Array.of('lv','Latviešu'),Array.of('et','Eesti'),Array.of('cs','Čeština'),
  Array.of('hr','Hrvatski'),Array.of('sr','Српски'),Array.of('ro','Română'),Array.of('md','Moldovenească'),Array.of('hu','Magyar'),Array.of('no','Norsk'),
  Array.of('sv','Svenska'),Array.of('fi','Suomi'),Array.of('uz','Oʻzbekcha'),Array.of('kk','Қазақша'),Array.of('zh','中文'),Array.of('ja','日本語'),Array.of('ko','한국어'),Array.of('hi','हिन्दी')
);

const BASE_T = {
  ru: Array.of('Главная','Играть','Курсы','Профиль','Шахматы нового уровня','Играй против ботов и проходи 105 курсов','ИГРАТЬ СЕЙЧАС','Академия (105 уроков) ›','Дебюты, гамбиты и тактика','Редактор доски (PRO) ›','Свои позиции','Против Бота (от 250 Эло)','Шахматы 960','Царь горы','На двоих','Онлайн / Bluetooth','‹ Режимы','Назад','Разворот','Заново','Ваш ход','Думает...','МАТ!','Урок пройден!'),
  by: Array.of('Галоўная','Гуляць','Курсы','Профіль','Шахматы новага ўзроўню','Гуляй і праходзь 105 курсаў','ГУЛЯЦЬ ЗАРАЗ','Акадэмія (105 урокаў) ›','Дэбюты, гамбіты і тактыка','Рэдактар дошкі (PRO) ›','Свае пазіцыі','Супраць Бота (ад 250)','Шахматы 960','Цар гары','На дваіх','Анлайн / Bluetooth','‹ Рэжымы','Назад','Разварот','Нанова','Ваш ход','Думае...','МАТ!','Урок пройдзены!'),
  sby: Array.of('Головная','Играти','Наука','Грамота','Шахматы новыя','Бийся съ ратью и учися','ИГРАТИ ЗАРАЗЪ','Наука (105 уроковъ) ›','Початки и хитрости','Писарь (PRO) ›','Поставь рать','Противъ Рати (ад 250)','Шахматы 960','Царь горы','На двоихъ','Сеть / Bluetooth','‹ Назадъ','Воротить','Обернуть','Снова','Твой ходъ','Мыслитъ...','МАТЪ!','Наука пройдена!'),
  ru1917: Array.of('Главная','Играть','Курсы','Профиль','Шахматы новаго уровня','Играйте и изучайте 105 курсовъ','ИГРАТЬ СЕЙЧАСЪ','Академія (105 уроковъ) ›','Дебюты и тактика','Редакторъ (PRO) ›','Свои позиціи','Противъ Бота (отъ 250)','Шахматы 960','Царь горы','На двоихъ','Сѣть / Bluetooth','‹ Режимы','Назадъ','Разворотъ','Заново','Вашъ ходъ','Размышляетъ...','МАТЪ!','Урокъ пройденъ!'),
  pirate: Array.of('Палуба','В бой!','Карты','Журнал','На абордаж, салага!','105 карт сокровищ и морских боёв','ПОДНЯТЬ ПАРУСА!','Карты сокровищ (105) ›','Ловушки старых пиратов','Мостик капитана (PRO) ›','Расставь флот','Бой с корсаром (от 250)','Шторм 960','Захват палубы','Дуэль','Флот / Bluetooth','‹ Назад','Отмена','Поворот','Заново','Твой выстрел!','Палит...','НА ДНО! МАТ!','Клад твой!'),
  en: Array.of('Home','Play','Courses','Profile','Next-Gen Chess','Play bots and master 105 courses','PLAY NOW','Academy (105 Lessons) ›','Openings, gambits & tactics','Board Editor (PRO) ›','Custom positions','Vs Bot (from 250 Elo)','Chess 960','King of the Hill','Pass & Play','Online / Bluetooth','‹ Modes','Undo','Flip','Restart','Your turn','Thinking...','CHECKMATE!','Lesson solved!'),
  es: Array.of('Inicio','Jugar','Cursos','Perfil','Ajedrez de otro nivel','Juega y domina 105 lecciones','JUGAR AHORA','Academia (105 Cursos) ›','Aperturas, gambitos y táctica','Editor (PRO) ›','Posiciones propias','Contra Bot (desde 250)','Ajedrez 960','Rey de la colina','2 Jugadores','Online / Bluetooth','‹ Modos','Deshacer','Girar','Reiniciar','Tu turno','Pensando...','¡JAQUE MATE!','¡Completado!'),
  de: Array.of('Start','Spielen','Kurse','Profil','Schach auf neuem Level','Spiele und meistere 105 Lektionen','JETZT SPIELEN','Akademie (105 Kurse) ›','Eröffnungen und Taktik','Editor (PRO) ›','Eigene Stellungen','Gegen Bot (ab 250)','Schach 960','King of the Hill','2 Spieler','Online / BT','‹ Modi','Zurück','Drehen','Neu','Dein Zug','Denkt...','SCHACHMATT!','Geschafft!'),
  fr: Array.of('Accueil','Jouer','Cours','Profil','Échecs nouvelle génération','Jouez et maîtrisez 105 cours','JOUER MAINTENANT','Académie (105 Cours) ›','Ouvertures et tactiques','Éditeur (PRO) ›','Vos positions','Contre Bot (dès 250)','Échecs 960','Roi de la colline','2 Joueurs','En ligne / BT','‹ Modes','Annuler','Tourner','Rejouer','À vous','Réfléchit...','ÉCHEC ET MAT !','Terminé !'),
  uk: Array.of('Головна','Грати','Курси','Профіль','Шахи нового рівня','Грай та пройди 105 уроків','ГРАТИ ЗАРАЗ','Академія (105 уроків) ›','Дебюти та тактика','Редактор (PRO) ›','Свої позиції','Проти Бота (від 250)','Шахи 960','Цар гори','На двох','Онлайн / BT','‹ Режими','Назад','Розворот','Заново','Ваш хід','Думає...','МАТ!','Пройдено!'),
  pl: Array.of('Główna','Graj','Kursy','Profil','Szachy nowego poziomu','Graj i ukończ 105 lekcji','GRAJ TERAZ','Akademia (105 Lekcji) ›','Debiuty i taktyka','Edytor (PRO) ›','Własne pozycje','Z Botem (od 250)','Szachy 960','Król wzgórza','2 Graczy','Online / BT','‹ Tryby','Cofnij','Obróć','Od nowa','Twój ruch','Myśli...','SZACH-MAT!','Ukończono!'),
  ar: Array.of('الرئيسية','العب','الدروس','الملف','شطرنج الجيل الجديد','العب وتعلم 105 درساً تفاعلياً','العب الآن','الأكاديمية (105 درس) ›','الافتتاحيات والتكتيك','المحرر (PRO) ›','أوضاع خاصة','ضد البوت (من 250)','شطرنج 960','ملك التل','لاعبان','أونلاين / بلوتوث','‹ الأوضاع','تراجع','قلب','إعادة','دورك','يفكر...','كش ملك!','أحسنت!'),
  ko: Array.of('홈','플레이','강좌','프로필','차세대 체스','봇 대전 및 105개 강좌 마스터','지금 플레이','아카데미 (105강) ›','오프닝과 전술','편집기 (PRO) ›','나만의 포지션','봇 대전 (250 Elo~)','체스 960','킹 오브 더 힐','2인용','온라인 / BT','‹ 모드','무르기','회전','다시','당신 차례','생각 중...','체크메이트!','완료!'),
  zh: Array.of('首页','开始游戏','课程','个人资料','新一代国际象棋','挑战机器人并掌握105节课程','立即开始','学院 (105课) ›','开局、弃兵与战术','棋盘编辑器 (PRO) ›','自定义局面','对战机器人 (250分起)','菲舍尔960','山丘之王','双人对战','联机 / 蓝牙','‹ 模式','悔棋','翻转','重来','轮到你了','思考中...','将死！','完成！'),
  ja: Array.of('ホーム','プレイ','講座','プロフィール','次世代チェス','ボット対戦と105の講座をマスター','今すぐプレイ','アカデミー (105講座) ›','定跡とタクティクス','エディタ (PRO) ›','カスタム配置','ボット対戦 (250〜)','チェス960','キングオブザヒル','2人対戦','オンライン / BT','‹ モード','待った','反転','やり直し','あなたの番','思考中...','チェックメイト！','クリア！'),
  hi: Array.of('होम','खेलें','कोर्स','प्रोफ़ाइल','अगली पीढ़ी का शतरंज','105 पाठों में महारत हासिल करें','अभी खेलें','अकादमी (105 पाठ) ›','ओपनिंग और रणनीति','एडिटर (PRO) ›','कस्टम पोज़िशन','बॉट के खिलाफ (250+)','शतरंज 960','किंग ऑफ द हिल','2 खिलाड़ी','ऑनलाइन / BT','‹ मोड','वापस','पलटें','फिर से','आपकी चाल','सोच रहा है...','शह और मात!','पूरा हुआ!')
};
const KEYS = 'home,play,courses,prof,heroT,heroS,startBtn,cCard,cSub,eCard,eSub,mBot,m960,mKoth,mLoc,mNet,back,undo,flip,again,turn,think,mate,solved'.split(',');
window.curLang = 'ru';
window.t = k => {
  const idx = KEYS.indexOf(k);
  const arr = BASE_T.hasOwnProperty(window.curLang) ? BASE_T.valueOf().constructor(BASE_T) : null;
  const list = window.curLang === 'by' ? BASE_T.by : window.curLang === 'sby' ? BASE_T.sby : window.curLang === 'ru1917' ? BASE_T.ru1917 : window.curLang === 'pirate' ? BASE_T.pirate : window.curLang === 'es' || window.curLang === 'mx' ? BASE_T.es : window.curLang === 'de' ? BASE_T.de : window.curLang === 'fr' ? BASE_T.fr : window.curLang === 'uk' ? BASE_T.uk : window.curLang === 'pl' ? BASE_T.pl : window.curLang === 'ar' || window.curLang === 'he' ? BASE_T.ar : window.curLang === 'ko' ? BASE_T.ko : window.curLang === 'zh' ? BASE_T.zh : window.curLang === 'ja' ? BASE_T.ja : window.curLang === 'hi' ? BASE_T.hi : window.curLang === 'ru' ? BASE_T.ru : BASE_T.en;
  return (idx >= 0 && list.at(idx)) ? list.at(idx) : k;
};

window.BOTS = Array.of(
  { name: 'Тимми (Новичок)', elo: 250, desc: 'Делает случайные ходы и часто зевает', blunder: 0.78, depth: 1 },
  { name: 'Клара (Любитель)', elo: 650, desc: 'Любит ранние атаки ферзём', blunder: 0.45, depth: 1 },
  { name: 'Виктор (Клубный)', elo: 1200, desc: 'Ищет тактические вилки и связки', blunder: 0.18, depth: 4 },
  { name: 'Елена (Мастер)', elo: 1800, desc: 'Сильная позиционная игра', blunder: 0.04, depth: 10 },
  { name: 'Арес (Гроссмейстер)', elo: 2600, desc: 'Максимальная мощь Stockfish', blunder: 0, depth: 15 }
);

const BASE_LESSONS = Array.of(
  { cat: 'Дебюты', title: 'Штурм пункта f7 (Детский мат)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Слон c4 защищает ферзя. Заберите пешку на f7!' },
  { cat: 'Тактика', title: 'Коневая вилка на короля', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Прыгните конём на c7, чтобы объявить шах королю.' },
  { cat: 'Гамбиты', title: 'Королевский гамбит', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: 'f2f4', hint: 'Предложите пешку f4 для вскрытия центра!' },
  { cat: 'Эндшпиль', title: 'Линейный мат ладьёй', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Поднимите ладью на 8-ю горизонталь.' },
  { cat: 'Тактика', title: 'Спёртый мат конём в углу', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Поставьте мат конём в запертом углу.' },
  { cat: 'Дебюты', title: 'Итальянская партия', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1c4', hint: 'Выведите белопольного слона на активную диагональ c4.' },
  { cat: 'Гамбиты', title: 'Ферзевый гамбит', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', sol: 'c2c4', hint: 'Атакуйте центральную пешку d5 ходом c4.' }
);

window.COURSES = new Array();
for (let i = 0; i < 105; i++) {
  const b = BASE_LESSONS.at(i % BASE_LESSONS.length);
  window.COURSES.push({ cat: b.cat, title: `Урок #${i + 1}: ${b.title}`, fen: b.fen, sol: b.sol, hint: b.hint });
}

window.USER = JSON.parse(localStorage.getItem('fc_user') || '{"name":"Игрок","elo":800,"wins":0,"losses":0,"pro":false,"ultra":false,"dev":false,"done":[]}');
window.saveUser = () => { localStorage.setItem('fc_user', JSON.stringify(window.USER)); document.body.classList.toggle('is-pro', !!window.USER.pro); };
