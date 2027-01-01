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
