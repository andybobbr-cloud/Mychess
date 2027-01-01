const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9wZWVyanNAMy45LjMvZGlzdC9wZWVyanMubWluLmpz')
};

const I18N = {
  ru: { menu:'Меню', settings:'Настройки', chooseMode:'Выберите режим игры', chooseSub:'Классика, варианты или мультиплеер', mClassic:'Классика', sClassic:'Против бота от 250 Эло', m960:'Шахматы 960', s960:'Случайная расстановка', mKoth:'Царь горы', sKoth:'Король в центре = победа', mLocal:'На двоих', sLocal:'За одним экраном', mMulti:'Мультиплеер (Сеть / BT)', sMulti:'По коду или через Bluetooth', undo:'Назад', flip:'Разворот', restart:'Заново', langLbl:'Язык / Мова', sideLbl:'Ваш цвет', botLbl:'Сила бота', timeLbl:'Контроль', themeLbl:'Тема доски', animLbl:'Анимация', hintLbl:'Подсказки', sfxLbl:'Звук', btBtn:'Поиск Bluetooth', hostBtn:'Создать онлайн-код', joinBtn:'Войти', yourTurn:'Ваш ход', think:'Думает...', mate:'МАТ • Партия окончена' },
  by: { menu:'Меню', settings:'Налады', chooseMode:'Абярыце рэжым гульні', chooseSub:'Класіка, варыянты або мультыплэер', mClassic:'Класіка', sClassic:'Супраць бота ад 250 Эла', m960:'Шахматы 960', s960:'Выпадковая расстаноўка', mKoth:'Цар гары', sKoth:'Кароль у цэнтры = перамога', mLocal:'На дваіх', sLocal:'За адным экранам', mMulti:'Мультыплэер (Сетка / BT)', sMulti:'Па кодзе або праз Bluetooth', undo:'Назад', flip:'Разварот', restart:'Нанова', langLbl:'Мова / Язык', sideLbl:'Ваш колер', botLbl:'Сіла бота', timeLbl:'Кантроль', themeLbl:'Тэма дошкі', animLbl:'Анімацыя', hintLbl:'Падказкі', sfxLbl:'Гук', btBtn:'Пошук Bluetooth', hostBtn:'Стварыць анлайн-код', joinBtn:'Увайсці', yourTurn:'Ваш ход', think:'Думае...', mate:'МАТ • Партыя скончана' },
  en: { menu:'Menu', settings:'Settings', chooseMode:'Select Game Mode', chooseSub:'Classic, variants or multiplayer', mClassic:'Classic', sClassic:'Vs bot from 250 Elo', m960:'Chess 960', s960:'Fischer random setup', mKoth:'King of the Hill', sKoth:'King to center = win', mLocal:'Pass & Play', sLocal:'Two players on one device', mMulti:'Multiplayer (Net / BT)', sMulti:'Online code or Bluetooth', undo:'Undo', flip:'Flip', restart:'Restart', langLbl:'Language', sideLbl:'Your color', botLbl:'Bot rating', timeLbl:'Time control', themeLbl:'Board theme', animLbl:'Animation', hintLbl:'Move hints', sfxLbl:'Sound', btBtn:'Connect Bluetooth', hostBtn:'Create online ID', joinBtn:'Join', yourTurn:'Your turn', think:'Thinking...', mate:'CHECKMATE • Game over' }
};
let lang = 'ru';
window.setLang = l => { lang = l; document.querySelectorAll('[data-t]').forEach(el => { const k = el.getAttribute('data-t'); if (I18N[l][k]) el.innerText = I18N[l][k]; }); };

const lBase = document.createElement('link'); lBase.rel = 'stylesheet'; lBase.href = CDN.cgCss; document.head.appendChild(lBase);
let themeLink = document.createElement('link'); themeLink.rel = 'stylesheet'; document.head.appendChild(themeLink);
window.setBoardTheme = t => { themeLink.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + t + '.css'; };
setBoardTheme('brown');

const load = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.onload = r; document.body.appendChild(e); });
let game, cg, sf, peer, conn, btChar, curMode = 'classic', myColor = 'white', wT = 180, bT = 180;
const _ctx = new (window.AudioContext || window.webkitAudioContext)();

function tone(type) {
  if (!document.getElementById('sfxToggle').checked) return;
  if (_ctx.state === 'suspended') _ctx.resume();
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  o.type = type === 'mate' ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(type === 'mate' ? 320 : type === 'cap' ? 260 : 155, _ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(50, _ctx.currentTime + 0.09);
  g.gain.setValueAtTime(0.2, _ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + 0.09);
  o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(_ctx.currentTime + 0.09);
}

function gen960() {
  const b = '________'.split('');
  const wPos = '0246'.split('').map(Number), bPos = '1357'.split('').map(Number);
  b[wPos.at(Math.floor(Math.random()*4))] = 'B'; b[bPos.at(Math.floor(Math.random()*4))] = 'B';
  const emp = () => b.map((v,i) => v==='_'?i:-1).filter(i=>i>=0);
  b[emp().at(Math.floor(Math.random()*6))] = 'Q'; b[emp().at(Math.floor(Math.random()*5))] = 'N'; b[emp().at(Math.floor(Math.random()*4))] = 'N';
  const rem = emp(); b[rem.at(0)] = 'R'; b[rem.at(1)] = 'K'; b[rem.at(2)] = 'R';
  return `${b.join('').toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${b.join('')} w KQkq - 0 1`;
}

function triggerMate() {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove());
  const loser = game.turn() === 'w' ? 'white' : 'black';
  const kEl = document.querySelector(`cg-board piece.king.${loser}`);
  if (!kEl) return;
  kEl.classList.add('mated');
  const tag = document.createElement('div'); tag.className = 'mate-tag'; tag.innerText = '#';
  tag.style.left = kEl.style.left; tag.style.top = kEl.style.top; tag.style.transform = kEl.style.transform;
  kEl.parentElement.appendChild(tag);
}
