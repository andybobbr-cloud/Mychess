window.LANGS = [
  ['ru','Русский'],['by','Беларуская'],['sby','Старабеларуская'],['ru1917','Русскій (1917)'],['pirate','Пиратский'],
  ['en','English (UK)'],['us','English (US)'],['ca','English (CA)'],['es','Español'],['mx','Español (MX)'],['pt','Português'],
  ['ar','العربية'],['he','עברית'],['de','Deutsch'],['fr','Français'],['it','Italiano'],['nl','Nederlands'],
  ['pl','Polski'],['uk','Українська'],['lt','Lietuvių'],['lv','Latviešu'],['et','Eesti'],['cs','Čeština'],
  ['hr','Hrvatski'],['sr','Српски'],['ro','Română'],['md','Moldovenească'],['hu','Magyar'],['no','Norsk'],
  ['sv','Svenska'],['fi','Suomi'],['uz','Oʻzbekcha'],['kk','Қазақша'],['zh','中文'],['ja','日本語'],['ko','한국어'],['hi','हिन्दी']
];

window.DICT = {
  ru: { home:'Главная', play:'Играть', courses:'Курсы', prof:'Профиль', heroT:'Шахматы нового уровня', heroS:'Играй против ботов, с друзьями или проходи курсы', startBtn:'ИГРАТЬ СЕЙЧАС', turn:'Ваш ход', think:'Думает...', mate:'МАТ! Партия завершена', solved:'Урок пройден! Отличный ход' },
  by: { home:'Галоўная', play:'Гуляць', courses:'Курсы', prof:'Профіль', heroT:'Шахматы новага ўзроўню', heroS:'Гуляй супраць ботаў, з сябрамі або праходзь курсы', startBtn:'ГУЛЯЦЬ ЗАРАЗ', turn:'Ваш ход', think:'Думае...', mate:'МАТ! Партыя скончана', solved:'Урок пройдзены!' },
  pirate: { home:'Палуба', play:'В бой!', courses:'Карты', prof:'Журнал', heroT:'На абордаж, салага!', heroS:'Сразись с корсарами или изучи тайны морей', startBtn:'ПОДНЯТЬ ПАРУСА!', turn:'Твой выстрел!', think:'Палит из пушек...', mate:'НА ДНО! МАТ!', solved:'Сокровище найдено!' },
  en: { home:'Home', play:'Play', courses:'Courses', prof:'Profile', heroT:'Next-Gen Chess', heroS:'Play bots, friends or master interactive courses', startBtn:'PLAY NOW', turn:'Your turn', think:'Thinking...', mate:'CHECKMATE!', solved:'Lesson completed!' },
  ar: { home:'الرئيسية', play:'العب', courses:'الدروس', prof:'الملف', heroT:'شطرنج الجيل الجديد', heroS:'العب ضد البوت أو الأصدقاء وتعلم التكتيك', startBtn:'العب الآن', turn:'دورك', think:'يفكر...', mate:'كش ملك!', solved:'أحسنت!' },
  ko: { home:'홈', play:'플레이', courses:'강좌', prof:'프로필', heroT:'차세대 체스', heroS:'봇, 친구와 대결하고 강좌를 마스터하세요', startBtn:'지금 플레이', turn:'당신 차례', think:'생각 중...', mate:'체크메이트!', solved:'레슨 완료!' }
};
window.curLang = 'ru';
window.t = k => (window.DICT[window.curLang] && window.DICT[window.curLang][k]) || window.DICT.en[k] || k;

window.BOTS = [
  { name: 'Тимми (Новичок)', elo: 250, desc: 'Делает случайные ходы и часто зевает', blunder: 0.78, depth: 1 },
  { name: 'Клара (Любитель)', elo: 650, desc: 'Любит ранние атаки ферзём', blunder: 0.45, depth: 1 },
  { name: 'Виктор (Клубный)', elo: 1200, desc: 'Ищет тактические вилки и связки', blunder: 0.18, depth: 4 },
  { name: 'Елена (Мастер)', elo: 1800, desc: 'Сильная позиционная игра', blunder: 0.04, depth: 10 },
  { name: 'Арес (Гроссмейстер)', elo: 2600, desc: 'Максимальная мощь Stockfish', blunder: 0, depth: 15 }
];

window.COURSES = [
  { cat: 'Дебюты', title: '1. Детский мат (Штурм f7)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Слон c4 защищает ферзя. Заберите пешку на f7!' },
  { cat: 'Тактика', title: '2. Коневая вилка', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Прыгните конём на c7, чтобы объявить шах королю.' },
  { cat: 'Гамбиты', title: '3. Королевский гамбит', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: 'f2f4', hint: 'Предложите пешку f4 для вскрытия центра!' },
  { cat: 'Эндшпиль', title: '4. Линейный мат ладьёй', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Поднимите ладью на 8-ю горизонталь.' },
  { cat: 'Тактика', title: '5. Спёртый мат конём', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Поставьте мат конём в запертом углу.' }
];

window.USER = JSON.parse(localStorage.getItem('fc_user') || '{"name":"Игрок","elo":800,"wins":0,"losses":0,"pro":false,"done":[]}');
window.saveUser = () => {
  localStorage.setItem('fc_user', JSON.stringify(window.USER));
  document.body.classList.toggle('is-pro', !!window.USER.pro);
};
