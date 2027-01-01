document.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('copy', e => e.preventDefault());
window.addEventListener('blur', () => document.body.classList.add('privacy-blur'));
window.addEventListener('focus', () => document.body.classList.remove('privacy-blur'));

const _ctx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(type) {
  if (!document.getElementById('sfxOn')?.checked) return;
  if (_ctx.state === 'suspended') _ctx.resume();
  const now = _ctx.currentTime;
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  if (type === 'mate') {
    o.type = 'sawtooth'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(420, now + 0.35);
    g.gain.setValueAtTime(0.28, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(now + 0.45);
  } else if (type === 'check') {
    o.type = 'square'; o.frequency.setValueAtTime(520, now); o.frequency.setValueAtTime(680, now + 0.08);
    g.gain.setValueAtTime(0.18, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(now + 0.22);
  } else {
    o.type = 'triangle'; o.frequency.setValueAtTime(type === 'cap' ? 280 : 165, now);
    o.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    g.gain.setValueAtTime(0.22, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(now + 0.09);
  }
}
const CHESS_CDN = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw==');
const SF_CDN    = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=');
const SVG_BASE  = atob('aHR0cHM6Ly91cGxvYWQud2lraW1lZGlhLm9yZy93aWtpcGVkaWEvY29tbW9ucy8=');
const MAP_W = { K:'4/42/Chess_klt45.svg', Q:'1/15/Chess_qlt45.svg', R:'7/72/Chess_rlt45.svg', B:'b/b1/Chess_blt45.svg', N:'7/70/Chess_nlt45.svg', P:'4/45/Chess_plt45.svg' };
const MAP_B = { K:'f/f0/Chess_kdt45.svg', Q:'4/47/Chess_qdt45.svg', R:'f/ff/Chess_rdt45.svg', B:'9/98/Chess_bdt45.svg', N:'e/ef/Chess_ndt45.svg', P:'c/c7/Chess_pdt45.svg' };
const THEMES = { brown: Array.of('#f0d9b5','#b58863'), blue: Array.of('#dee3e6','#8ca2ad'), green: Array.of('#ebecd0','#779556'), pro: Array.of('#334155','#0f172a') };

const TIMES = Array.of(
  { id:'0.25+0', name:'⚡ Пуля 15с', sec:15, inc:0 }, { id:'1+0', name:'🚀 Пуля 1+0', sec:60, inc:0 },
  { id:'1+1', name:'🚀 Пуля 1+1', sec:60, inc:1 }, { id:'2+1', name:'🚀 Пуля 2+1', sec:120, inc:1 },
  { id:'3+0', name:'🔥 Блиц 3+0', sec:180, inc:0 }, { id:'3+2', name:'🔥 Блиц 3+2', sec:180, inc:2 },
  { id:'5+0', name:'🔥 Блиц 5+0', sec:300, inc:0 }, { id:'5+3', name:'🔥 Блиц 5+3', sec:300, inc:3 },
  { id:'10+0', name:'⏱️ Рапид 10+0', sec:600, inc:0 }, { id:'15+10', name:'⏱️ Рапид 15+10', sec:900, inc:10 },
  { id:'30+0', name:'🏛️ Классика 30+0', sec:1800, inc:0 }, { id:'inf', name:'♾️ Без часов', sec:99999, inc:0 }
);

const VARIANTS = Array.of(
  { id:'classic', name:'1. Классика', desc:'Стандартные правила шахмат', fen:'start' },
  { id:'960', name:'2. Шахматы 960', desc:'Случайная расстановка Фишера', fen:'nqbrknbr/pppppppp/8/8/8/8/PPPPPPPP/NQBRKNBR w KQkq - 0 1' },
  { id:'koth', name:'3. Царь горы', desc:'Король в центр (e4/d4/e5/d5)', fen:'start' },
  { id:'3check', name:'4. Три шаха', desc:'Победа за 3 объявленных шаха', fen:'start' },
  { id:'horde', name:'5. Орда (36 пешек)', desc:'Армия пешек белых против фигур', fen:'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1' },
  { id:'atomic', name:'6. Атомные шахматы', desc:'Взятие взрывает фигуры вокруг', fen:'start' },
  { id:'racing', name:'7. Гонка королей', desc:'Доведи короля до 8-й горизонтали', fen:'8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1' },
  { id:'armageddon', name:'8. Армагеддон', desc:'5 мин против 4 мин, ничья = чёрным', fen:'start' },
  { id:'pawns', name:'9. Пешечный шторм', desc:'Короли и 16 пешек в два ряда', fen:'4k3/pppppppp/pppppppp/8/8/PPPPPPPP/PPPPPPPP/4K3 w - - 0 1' },
  { id:'knights', name:'10. Конный десант', desc:'Армия из 7 коней у каждого', fen:'nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/NNNNKNNN w - - 0 1' },
  { id:'anti', name:'11. Поддавки (Анти)', desc:'Отдай все фигуры быстрее соперника', fen:'start' },
  { id:'local', name:'12. На двоих', desc:'Классика за одним экраном', fen:'start' }
);

let game = null, sf = null, mode = 'classic', myCol = 'white', flipped = false, selSq = null, lastMv = null, hintMv = null, isHintReq = false;
let bot = BOTS.at(0), activeCourse = 0, boardTheme = 'brown', goldPcs = false, curTime = TIMES.at(4), wSec = 180, bSec = 180, checksW = 0, checksB = 0;


window.goTab = tab => { document.querySelectorAll('.view').forEach(v => v.classList.remove('active')); document.querySelectorAll('.nav-btn').forEach(n => n.classList.remove('active')); document.getElementById('v-' + tab)?.classList.add('active'); document.getElementById('nav-' + tab)?.classList.add('active'); if (tab === 'prof') renderProf(); };
window.openM = id => document.getElementById(id)?.classList.add('open');
window.closeM = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
window.setLanguage = l => { window.curLang = l; localStorage.setItem('fc_lang', l); document.body.dir = (l === 'ar' || l === 'he') ? 'rtl' : 'ltr'; document.querySelectorAll('[data-t]').forEach(el => el.innerText = t(el.getAttribute('data-t'))); };
window.setBoardThm = th => { if (th === 'pro' && !USER.pro) { openM('proM'); return; } boardTheme = th; renderBoard(); };
window.toggleGold = on => { if (on && !USER.pro) { document.getElementById('gPcs').checked = false; openM('proM'); return; } goldPcs = on; renderBoard(); };
window.renderProf = () => { document.getElementById('nickIn').value = USER.name; document.getElementById('profBadge').innerText = USER.dev ? 'DEV' : USER.ultra ? 'ULTRA' : USER.pro ? 'PRO' : 'FREE'; document.getElementById('profDetails').innerText = `Аккаунт: ${USER.loggedIn ? USER.email : 'Гость'}\nЭло: ${USER.elo} • Побед: ${USER.wins} / Поражений: ${USER.losses}\nУроков: ${USER.done.length}/105`; };
window.pickBot = i => { bot = BOTS.at(i); closeM(); launchGame('classic'); };
window.pickCustomElo = () => { const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('cElo').value) || 250)); bot = { name: `Бот (${e})`, elo: e, blunder: e <= 400 ? 0.78 : 0.2, depth: e <= 800 ? 1 : 6 }; closeM(); launchGame('classic'); };
window.startCourse = i => { activeCourse = i; goTab('play'); launchGame('course'); };
window.openEditor = () => { if (!USER.pro) { openM('proM'); return; } goTab('play'); launchGame('editor'); };
window.backToModes = () => { document.getElementById('playMenu').style.display = 'flex'; document.getElementById('arenaBox').style.display = 'none'; };

window.renderBoard = () => {
  const el = document.getElementById('board'); if (!el) return;
  el.innerHTML = '';
  const files = 'abcdefgh'.split(''), ranks = '87654321'.split('');
  if (flipped) { files.reverse(); ranks.reverse(); }
  const moves = (game && selSq) ? game.moves({ square: selSq, verbose: true }).map(m => m.to) : new Array();
  const cols = boardTheme === 'blue' ? THEMES.blue : boardTheme === 'green' ? THEMES.green : boardTheme === 'pro' ? THEMES.pro : THEMES.brown;
  ranks.forEach((r, ri) => {
    files.forEach((f, fi) => {
      const sq = f + r, cell = document.createElement('div');
      cell.className = 'sq'; cell.style.background = (ri + fi) % 2 === 0 ? cols.at(0) : cols.at(1);
      if (lastMv && (lastMv.from === sq || lastMv.to === sq)) cell.style.boxShadow = 'inset 0 0 0 100px rgba(255,255,51,.35)';
      if (hintMv && (hintMv.slice(0,2) === sq || hintMv.slice(2,4) === sq)) cell.style.boxShadow = 'inset 0 0 0 4px #a855f7, inset 0 0 20px rgba(168,85,247,.6)';
      if (selSq === sq) cell.style.boxShadow = 'inset 0 0 0 100px rgba(16,185,129,.45)';
      const p = game ? game.get(sq) : null;
      if (p) {
        const img = document.createElement('img'), tUp = p.type.toUpperCase();
        img.src = SVG_BASE + (p.color === 'w' ? MAP_W[tUp] : MAP_B[tUp]);
        if (goldPcs && p.color === 'w') img.style.filter = 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.15)';
        if (game && p.type === 'k' && p.color === game.turn()) {
          if (game.in_checkmate()) cell.classList.add('mated-sq');
          else if (game.in_check()) cell.classList.add('in-check');
        }
        cell.appendChild(img);
      }
      if (moves.includes(sq)) { const d = document.createElement('div'); d.className = p ? 'cap-ring' : 'dot'; cell.appendChild(d); }
      cell.onclick = () => onSqClick(sq);
      el.appendChild(cell);
    });
  });
};


function onSqClick(sq) {
  if (!game || game.game_over()) return;
  if (mode === 'editor') { const c = game.get(sq); if (!c) game.put({ type: 'q', color: 'w' }, sq); else if (c.color === 'w') game.put({ type: c.type, color: 'b' }, sq); else game.remove(sq); renderBoard(); return; }
  const myTurnColor = myCol === 'white' ? 'w' : 'b';
  if (mode !== 'local' && mode !== 'course' && game.turn() !== myTurnColor) return;
  if (selSq) {
    const mv = game.move({ from: selSq, to: sq, promotion: 'q' }); selSq = null; hintMv = null;
    if (mv) {
      if (mv.color === 'w') wSec += curTime.inc; else bSec += curTime.inc;
      lastMv = mv; renderBoard();
      if (mode === 'course') {
        const c = COURSES.at(activeCourse);
        if (c.sol === mv.from + mv.to) { playSfx('mate'); document.getElementById('status').innerText = t('solved'); if (!USER.done.includes(activeCourse)) { USER.done.push(activeCourse); saveUser(); renderCourses(); } }
        else { document.getElementById('status').innerText = 'Попробуйте другой ход!'; setTimeout(() => { game.undo(); lastMv = null; renderBoard(); }, 450); }
        return;
      }
      if (game.in_checkmate()) { playSfx('mate'); document.getElementById('status').innerText = t('mate'); USER.wins++; USER.elo += 12; saveUser(); return; }
      playSfx(game.in_check() ? 'check' : mv.captured ? 'cap' : 'move');
      if (mode !== 'local') { document.getElementById('status').innerText = t('think'); setTimeout(botTurn, 300); }
      return;
    }
  }
  const p = game.get(sq); if (p && p.color === game.turn()) selSq = sq;
  renderBoard();
}

function botTurn() {
  if (!game || game.game_over()) return;
  const ms = game.moves({ verbose: true }); if (!ms.length) return;
  if (Math.random() < bot.blunder || !sf || mode !== 'classic') {
    const r = ms.at(Math.floor(Math.random() * ms.length)); game.move(r); bSec += curTime.inc; lastMv = r; renderBoard();
    playSfx(game.in_checkmate() ? 'mate' : game.in_check() ? 'check' : r.captured ? 'cap' : 'move');
    document.getElementById('status').innerText = game.in_checkmate() ? t('mate') : t('turn'); return;
  }
  isHintReq = false; sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + bot.depth);
}

window.ultraHint = () => {
  if (!game || game.game_over()) return;
  const ms = game.moves({ verbose: true }); if (!ms.length) return;
  if (!sf) { const r = ms.at(0); hintMv = r.from + r.to; document.getElementById('status').innerText = `💡 Подсказка: ${r.from} → ${r.to}`; renderBoard(); return; }
  isHintReq = true; document.getElementById('status').innerText = '💡 ULTRA ищет лучший ход...';
  sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth 10');
};

window.launchGame = async m => {
  mode = m; document.getElementById('playMenu').style.display = 'none'; document.getElementById('arenaBox').style.display = 'flex';
  document.getElementById('oppName').innerText = m === 'local' ? 'Игрок 2' : m === 'editor' ? 'Редактор PRO' : `${bot.name} (${bot.elo})`;
  document.getElementById('modeSub').innerText = `${m.toUpperCase()} • ${curTime.name}`;
  if (!game) {
    await new Promise(r => { const s = document.createElement('script'); s.src = CHESS_CDN; s.onload = r; s.onerror = r; document.body.appendChild(s); });
    if (window.Chess) game = new Chess();
    try {
      const blob = new Blob([`importScripts('${SF_CDN}');`], { type: 'application/javascript' });
      sf = new Worker(URL.createObjectURL(blob));
      sf.onmessage = e => {
        if (typeof e.data === 'string' && e.data.startsWith('bestmove')) {
          const mv = e.data.split(' ').at(1); if (!mv || mv === '(none)' || !game) return;
          if (isHintReq) { isHintReq = false; hintMv = mv; document.getElementById('status').innerText = `💡 Подсказка: ${mv.slice(0,2)} → ${mv.slice(2,4)}`; renderBoard(); return; }
          lastMv = game.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: 'q' }); bSec += curTime.inc; renderBoard();
          playSfx(game.in_checkmate() ? 'mate' : game.in_check() ? 'check' : lastMv?.captured ? 'cap' : 'move');
          document.getElementById('status').innerText = game.in_checkmate() ? t('mate') : t('turn');
        }
      };
    } catch (e) {}
  }
  resetMatch();
};

window.resetMatch = () => {
  if (!game) { renderBoard(); return; }
  selSq = null; lastMv = null; hintMv = null;
  if (mode === 'course') { const c = COURSES.at(activeCourse); game.load(c.fen); document.getElementById('oppName').innerText = c.cat; document.getElementById('modeSub').innerText = c.title; document.getElementById('status').innerText = c.hint; flipped = game.turn() === 'b'; renderBoard(); return; }
  const v = VARIANTS.find(x => x.id === mode);
  if (v && v.fen !== 'start') game.load(v.fen); else game.reset();
  wSec = mode === 'armageddon' ? 300 : curTime.sec; bSec = mode === 'armageddon' ? 240 : curTime.sec;
  const fmt = s => curTime.id === 'inf' ? '∞' : `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  document.getElementById('wClk').innerText = fmt(wSec); document.getElementById('bClk').innerText = fmt(bSec);
  const s = document.getElementById('sSel').value; myCol = s === 'rnd' ? (Math.random() < 0.5 ? 'white' : 'black') : s;
  flipped = myCol === 'black'; renderBoard(); document.getElementById('status').innerText = t('turn');
  if (((game.turn() === 'w' && myCol === 'black') || (game.turn() === 'b' && myCol === 'white')) && mode !== 'local' && mode !== 'editor') setTimeout(botTurn, 350);
};
window.undoMv = () => { if (game) { game.undo(); if (mode !== 'local') game.undo(); selSq = null; lastMv = null; hintMv = null; renderBoard(); } };
let USED_C = JSON.parse(localStorage.getItem('fc_uc') || '[]'), VALID_C = JSON.parse(localStorage.getItem('fc_vc') || '{"FRIED2027":"pro","ULTRA2027":"ultra"}');
window.redeemCode = () => { const c = document.getElementById('pCode').value.trim().toUpperCase(); if (!c || USED_C.includes(c)) { alert('Код недействителен или уже погашен'); return; } if (VALID_C[c]) { USER.pro = true; if (VALID_C[c] === 'ultra') { USER.ultra = true; USER.elo += 200; } USED_C.push(c); localStorage.setItem('fc_uc', JSON.stringify(USED_C)); saveUser(); closeM(); renderProf(); alert('Тариф активирован!'); } else alert('Неверный код'); };
window.genCode = tp => { const c = `FC-${tp.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`; VALID_C[c] = tp; localStorage.setItem('fc_vc', JSON.stringify(VALID_C)); document.getElementById('genOut').innerText = 'Одноразовый код: ' + c; };
window.devSetElo = () => { const v = parseInt(document.getElementById('devEloIn').value); if (!isNaN(v)) { USER.elo = v; saveUser(); renderProf(); } };
window.devBan = () => { const n = document.getElementById('devBanIn').value.trim(); if (n) alert(`Игрок ${n} получил перманентный БАН!`); };
window.devQueen = () => { if (!game) { alert('Сначала начните партию!'); return; } for (let s of 'd4,e4,d5,e5,c4,f4,d3,e3'.split(',')) { if (!game.get(s)) { game.put({ type: 'q', color: game.turn() }, s); renderBoard(); closeM(); playSfx('mate'); return; } } };
window.devWipeEnemy = () => { if (!game) return; const opp = game.turn() === 'w' ? 'b' : 'w'; game.SQUARES.forEach(s => { const p = game.get(s); if (p && p.color === opp && p.type !== 'k') game.remove(s); }); renderBoard(); closeM(); };
window.devInstantWin = () => { if (!game) return; playSfx('mate'); document.getElementById('status').innerText = '⚡ ПОБЕДА РЕШЕНИЕМ РАЗРАБОТЧИКА!'; USER.wins++; USER.elo += 25; saveUser(); renderProf(); closeM(); };
window.devUnlockAllCourses = () => { for (let i = 0; i < 105; i++) if (!USER.done.includes(i)) USER.done.push(i); saveUser(); renderCourses(); alert('Все 105 курсов пройдены!'); };

let FRIENDS = Array.of({ name: 'Magnus_Fan', elo: 1450 }, { name: 'AlexChess', elo: 920 });
window.renderFriends = () => { const b = document.getElementById('friendList'); if (!b) return; b.innerHTML = ''; FRIENDS.forEach(f => b.insertAdjacentHTML('beforeend', `<div class="card" style="display:flex;justify-content:space-between;align-items:center"><b>${f.name} (${f.elo})</b><button class="btn btn-accent" onclick="bot={name:'${f.name}',elo:${f.elo},blunder:.2,depth:4};closeM();launchGame('classic')">Вызов</button></div>`)); };
window.addFriend = () => { const n = document.getElementById('addFriendIn').value.trim(); if (n) { FRIENDS.push({ name: n, elo: 1000 }); renderFriends(); } };
window.openWrapped = () => { document.getElementById('wrapBody').innerHTML = `<div style="text-align:center;line-height:1.7"><b>${USER.name}</b><br>Рейтинг: <b>${USER.elo} Эло</b><br>Побед: <b>${USER.wins}</b><br>Уроков: <b>${USER.done.length}/105</b></div>`; openM('wrapM'); };
window.askCoach = () => { document.getElementById('coachText').innerText = game && game.in_check() ? 'Внимание: ШАХ! Защитите короля.' : 'Развивайте коней и слонов к центру (e4, d4, e5, d5) и сделайте рокировку.'; openM('coachM'); };
const LEGALS = { rules: '<b>Правила FriedChess:</b><br>Запрещены движки, подсказки и оскорбления. Нарушение = перманентный БАН.', privacy: '<b>Политика:</b><br>Храним только игровой прогресс и никнейм.', terms: '<b>Условия:</b><br>PRO ($2) и ULTRA ($5) открывают редактор и бонусы.' };
window.showLegal = k => { document.getElementById('legalBody').innerHTML = LEGALS[k]; openM('legalM'); };
window.handleAuth = reg => { const e = document.getElementById('authEmail').value.trim(), n = document.getElementById('authNick').value.trim(); if (!e) return; if (reg && !document.getElementById('agreeTerms').checked) { alert('Примите правила!'); return; } USER.email = e; if (n) USER.name = n; USER.loggedIn = true; saveUser(); renderProf(); closeM(); };
window.renderCourses = () => { const b = document.getElementById('courseList'); if (!b) return; b.innerHTML = ''; COURSES.forEach((c, i) => b.insertAdjacentHTML('beforeend', `<div class="card" onclick="startCourse(${i})"><b>${c.title}${USER.done.includes(i) ? ' ✅' : ''}</b><span>${c.cat} • ${c.hint}</span></div>`)); };

setInterval(() => { if (!game || game.game_over() || document.getElementById('arenaBox').style.display !== 'flex' || curTime.id === 'inf' || mode === 'course' || mode === 'editor') return; if (game.turn() === 'w') wSec = Math.max(0, wSec - 1); else bSec = Math.max(0, bSec - 1); const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; document.getElementById('wClk').innerText = fmt(wSec); document.getElementById('bClk').innerText = fmt(bSec); if (wSec === 0 || bSec === 0) document.getElementById('status').innerText = 'ВРЕМЯ ВЫШЛО!'; }, 1000);
const pMenu = document.getElementById('playMenu');
if (pMenu) {
  let timeBtns = '<div class="grid-times">';
  TIMES.forEach((tm, idx) => { timeBtns += `<button class="time-btn ${idx === 4 ? 'sel' : ''}" onclick="document.querySelectorAll('.time-btn').forEach(b=>b.classList.remove('sel'));this.classList.add('sel');curTime=TIMES.at(${idx})">${tm.name}</button>`; });
  timeBtns += '</div>';
  pMenu.innerHTML = `<div class="card" style="cursor:default"><b>⏱️ Контроль времени</b>${timeBtns}</div><div class="card" onclick="openM('botM')"><b>⚙️ Выбрать бота / Точное Эло</b><span>Сейчас: Тимми (250 Эло)</span></div>`;
  VARIANTS.forEach(v => pMenu.insertAdjacentHTML('beforeend', `<div class="card" onclick="launchGame('${v.id}')"><b>${v.name}</b><span>${v.desc}</span></div>`));
  pMenu.insertAdjacentHTML('beforeend', '<div class="card" style="border-color:var(--accent)" onclick="openM(\'netM\')"><b>🌐 Онлайн / Bluetooth</b><span>Дуэль с другом по коду или BLE</span></div>');
}
LANGS.forEach(p => document.getElementById('lSel')?.insertAdjacentHTML('beforeend', `<option value="${p.at(0)}">${p.at(1)}</option>`));
BOTS.forEach((b, i) => document.getElementById('botList')?.insertAdjacentHTML('beforeend', `<div class="card" onclick="pickBot(${i})"><b>${b.name} (${b.elo})</b><span>${b.desc}</span></div>`));
renderCourses(); saveUser(); renderProf(); setLanguage(window.curLang);
