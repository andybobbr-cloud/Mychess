const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  cgPic: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmNidXJuZXR0LmNzcw=='),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9wZWVyanNAMy45LjMvZGlzdC9wZWVyanMubWluLmpz')
};

[CDN.cgCss, CDN.cgPic].forEach(h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
let themeLink = document.createElement('link'); themeLink.rel = 'stylesheet'; document.head.appendChild(themeLink);
window.setBoardTheme = t => { themeLink.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + t + '.css'; };
setBoardTheme('brown');

const load = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.onload = r; document.body.appendChild(e); });
let game, cg, sf, peer, conn, curMode = 'classic', myColor = 'white', wT = 180, bT = 180;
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
  const b = Array(8).fill('');
  const wSq =, bSq =;
  b[wSq[Math.floor(Math.random()*4)]] = 'B'; b[bSq[Math.floor(Math.random()*4)]] = 'B';
  const emp = () => b.map((v,i) => v===''?i:-1).filter(i=>i>=0);
  b[emp()[Math.floor(Math.random()*6)]] = 'Q'; b[emp()[Math.floor(Math.random()*5)]] = 'N'; b[emp()[Math.floor(Math.random()*4)]] = 'N';
  const rem = emp(); b[rem[0]] = 'R'; b[rem[1]] = 'K'; b[rem[2]] = 'R';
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

window.openModal = id => document.getElementById(id).classList.add('open');
window.closeModals = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
window.updateBotName = () => { const s = document.getElementById('lvl'); document.getElementById('oppName').innerText = 'Stockfish ' + s.value; };
const say = t => document.getElementById('status').innerText = t;

window.goHome = () => {
  document.getElementById('homeScreen').style.display = 'flex';
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('homeBtn').style.display = 'none';
};

window.startMode = mode => {
  curMode = mode;
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  const names = { classic: 'Классика', '960': 'Шахматы 960', koth: 'Царь горы', local: 'На двоих', p2p: 'Мультиплеер' };
  document.getElementById('wAdv').innerText = 'Режим: ' + names[mode];
  if (mode === 'local') { document.getElementById('oppAv').innerText = '2П'; document.getElementById('oppName').innerText = 'Игрок 2 (Чёрные)'; }
  else if (mode === 'p2p') { document.getElementById('oppAv').innerText = 'P2P'; document.getElementById('oppName').innerText = 'Соперник в сети'; }
  else { document.getElementById('oppAv').innerText = 'SF'; updateBotName(); }
  restartMode();
};

function dests() {
  const d = new Map();
  game.SQUARES.forEach(s => { const m = game.moves({ square: s, verbose: true }); if (m.length) d.set(s, m.map(x => x.to)); });
  return d;
}

function checkKothWin() {
  if (curMode !== 'koth') return false;
  return ['e4', 'd4', 'e5', 'd5'].some(sq => { const p = game.get(sq); return p && p.type === 'k'; });
}

function sync(lastMove) {
  const turn = game.turn() === 'w' ? 'white' : 'black';
  const movColor = curMode === 'local' ? 'both' : (curMode === 'p2p' ? myColor : 'white');
  const over = game.game_over() || checkKothWin();
  cg.set({ fen: game.fen(), turnColor: turn, check: game.in_check(), lastMove, movable: { color: movColor, dests: over ? new Map() : dests() } });
  const h = game.history();
  document.getElementById('tape').innerText = h.length ? h.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + m).join(' ') : '1. ...';
  document.getElementById('wClk').classList.toggle('on', game.turn() === 'w');
  document.getElementById('bClk').classList.toggle('on', game.turn() === 'b');
  if (game.in_checkmate()) setTimeout(triggerMate, 100);
}

function makeBotMove() {
  if (game.game_over() || checkKothWin()) return;
  const elo = parseInt(document.getElementById('lvl').value);
  const allMoves = game.moves({ verbose: true });
  if (!allMoves.length) return;
  const blunderChance = elo === 250 ? 0.75 : elo === 600 ? 0.40 : elo === 1100 ? 0.15 : 0;
  if (Math.random() < blunderChance) {
    const rnd = allMoves[Math.floor(Math.random() * allMoves.length)];
    applyMove(rnd.from + rnd.to + (rnd.promotion || ''));
    return;
  }
  const depth = elo <= 600 ? 1 : elo <= 1100 ? 4 : elo <= 1700 ? 10 : 15;
  sf.postMessage('position fen ' + game.fen());
  sf.postMessage('go depth ' + depth);
}

function applyMove(uci) {
  const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  sync([uci.slice(0, 2), uci.slice(2, 4)]);
  if (checkKothWin()) { tone('mate'); say('ЦАРЬ ГОРЫ • Король занял центр!'); return; }
  if (game.in_checkmate()) { tone('mate'); say('МАТ • Партия окончена'); return; }
  tone(mv?.captured ? 'cap' : 'move');
  say(curMode === 'local' ? (game.turn() === 'w' ? 'Ход белых' : 'Ход чёрных') : 'Ваш ход');
  cg.playPremove();
}

window.restartMode = () => {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove());
  document.querySelectorAll('piece.mated').forEach(e => e.classList.remove('mated'));
  if (curMode === '960') game.load(gen960()); else game.reset();
  wT = bT = parseInt(document.getElementById('tCtrl').value);
  document.getElementById('evFill').style.height = '50%';
  cg.set({ orientation: curMode === 'p2p' ? myColor : 'white' });
  sync(undefined);
  say(curMode === 'local' ? 'Ход белых' : 'Ваш ход');
};

window.undoMove = () => { if (curMode !== 'p2p') { document.querySelectorAll('.mate-tag').forEach(e => e.remove()); game.undo(); if (curMode !== 'local') game.undo(); sync(undefined); say('Ход возвращён'); } };

window.hostP2P = () => {
  peer = new Peer();
  peer.on('open', id => { document.getElementById('myPeerId').innerText = 'Ваш ID: ' + id; myColor = 'white'; startMode('p2p'); say('Ожидание друга...'); });
  peer.on('connection', c => { conn = c; bindP2P(); closeModals(); say('Друг вошёл • Ваш ход'); });
};

window.joinP2P = () => {
  const id = document.getElementById('joinInput').value.trim(); if (!id) return;
  peer = new Peer();
  peer.on('open', () => { conn = peer.connect(id); myColor = 'black'; startMode('p2p'); bindP2P(); closeModals(); say('Подключено • Вы чёрные'); });
};

function bindP2P() { conn.on('data', uci => applyMove(uci)); }

setInterval(() => {
  if (!game || game.game_over() || document.getElementById('gameScreen').style.display !== 'flex') return;
  if (game.turn() === 'w') wT = Math.max(0, wT - 1); else bT = Math.max(0, bT - 1);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  document.getElementById('wClk').innerText = fmt(wT); document.getElementById('bClk').innerText = fmt(bT);
}, 1000);

async function boot() {
  const [{ Chessground }] = await Promise.all([import(CDN.cgJs), load(CDN.chJs), load(CDN.prJs)]);
  game = new Chess();
  const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data !== 'string') return;
    if (e.data.includes('score cp')) {
      const raw = parseInt(e.data.split('score cp ')[1]), wCp = game.turn() === 'w' ? raw : -raw;
      document.getElementById('bAdv').innerText = 'Оценка: ' + (wCp >= 0 ? '+' : '') + (wCp / 100).toFixed(1);
      document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 + wCp / 15)) + '%';
    }
    if (e.data.startsWith('bestmove') && curMode !== 'p2p' && curMode !== 'local') {
      const m = e.data.split(' ')[1]; if (m && m !== '(none)') applyMove(m);
    }
  };

  cg = Chessground(document.getElementById('board'), {
    fen: game.fen(),
    animation: { enabled: true, duration: 260 },
    movable: { free: false, color: 'white', dests: dests(), events: { after: (o, d) => {
      const mv = game.move({ from: o, to: d, promotion: 'q' }); if (!mv) return;
      sync([o, d]);
      if (checkKothWin()) { tone('mate'); say('ЦАРЬ ГОРЫ • Вы заняли центр!'); return; }
if (game.in_checkmate()) { tone('mate'); say('МАТ • Вы победили!'); return; }
tone(mv.captured ? 'cap' : 'move');
if (curMode === 'local') { say(game.turn() === 'w' ? 'Ход белых' : 'Ход чёрных'); return; }
if (curMode === 'p2p' && conn) { conn.send(o + d); say('Ход соперника...'); return; }
say('Соперник думает...'); setTimeout(makeBotMove, 300);
}}},
premovable: { enabled: true }, drawable: { enabled: true }
});
window.cg = cg;
}
boot();
