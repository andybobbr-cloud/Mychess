const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  cgPic: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmNidXJuZXR0LmNzcw=='),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9wZWVyanNAMy45LjMvZGlzdC9wZWVyanMubWluLmpz')
};
const BOOK = {
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1': ['c7c5', 'e7e5', 'e7e6', 'c7c6', 'd7d6', 'g8f6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1': ['g8f6', 'd7d5', 'e7e6', 'f7f5', 'g7g6'],
  'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq - 0 1': ['e7e5', 'c7c5', 'g8f6', 'e7e6']
};

[CDN.cgCss, CDN.cgPic].forEach(h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
let themeLink = document.createElement('link'); themeLink.rel = 'stylesheet'; document.head.appendChild(themeLink);
window.setBoardTheme = t => { themeLink.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + t + '.css'; };
setBoardTheme('brown');

const load = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.onload = r; document.body.appendChild(e); });
let game, cg, sf, peer, conn, myColor = 'white', isP2P = false, lastCp = 0, acc = [], wT = 180, bT = 180;
const _ctx = new (window.AudioContext || window.webkitAudioContext)();

function tone(type) {
  if (!document.getElementById('sfxToggle').checked) return;
  if (_ctx.state === 'suspended') _ctx.resume();
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  o.type = type === 'mate' ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(type === 'mate' ? 320 : type === 'cap' ? 260 : 155, _ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(type === 'mate' ? 80 : 50, _ctx.currentTime + (type === 'mate' ? 0.35 : 0.08));
  g.gain.setValueAtTime(0.22, _ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + (type === 'mate' ? 0.35 : 0.08));
  o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(_ctx.currentTime + (type === 'mate' ? 0.35 : 0.08));
}

function triggerMateOnBoard() {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove());
  const loserColor = game.turn() === 'w' ? 'white' : 'black';
  const kingEl = document.querySelector(`cg-board piece.king.${loserColor}`);
  if (!kingEl) return;
  kingEl.classList.add('mated');
  const tag = document.createElement('div');
  tag.className = 'mate-tag';
  tag.innerText = '#';
  tag.style.left = kingEl.style.left;
  tag.style.top = kingEl.style.top;
  tag.style.transform = kingEl.style.transform;
  kingEl.parentElement.appendChild(tag);
}

window.openModal = id => document.getElementById(id).classList.add('open');
window.closeModals = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
window.updateBotName = () => { const s = document.getElementById('lvl'); document.getElementById('oppName').innerText = 'Stockfish ' + s.options[s.selectedIndex].text; };
const say = t => document.getElementById('status').innerText = t;

function dests() {
  const d = new Map();
  game.SQUARES.forEach(s => { const m = game.moves({ square: s, verbose: true }); if (m.length) d.set(s, m.map(x => x.to)); });
  return d;
}

function sync(lastMove) {
  const turn = game.turn() === 'w' ? 'white' : 'black';
  cg.set({ fen: game.fen(), turnColor: turn, check: game.in_check(), lastMove, movable: { color: isP2P ? myColor : 'white', dests: game.game_over() ? new Map() : dests() } });
  const h = game.history();
  document.getElementById('tape').innerText = h.length ? h.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + m).join(' ') : '1. ...';
  document.getElementById('wClk').classList.toggle('on', game.turn() === 'w');
  document.getElementById('bClk').classList.toggle('on', game.turn() === 'b');
  if (game.in_checkmate()) setTimeout(triggerMateOnBoard, 120);
}

function applyMove(uci) {
  const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  sync([uci.slice(0, 2), uci.slice(2, 4)]);
  if (game.in_checkmate()) { tone('mate'); say('МАТ • Партия окончена'); return; }
  tone(mv?.captured ? 'cap' : 'move');
  say('Ваш ход');
  cg.playPremove();
}

window.resetGame = () => {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove());
  document.querySelectorAll('piece.mated').forEach(e => e.classList.remove('mated'));
  isP2P = false; myColor = 'white'; game.reset(); lastCp = 0; acc = [];
  wT = bT = parseInt(document.getElementById('tCtrl').value);
  document.getElementById('evFill').style.height = '50%'; document.getElementById('bAdv').innerText = 'Оценка: 0.0';
  cg.set({ orientation: 'white' }); sync(undefined); say('Ваш ход');
};

window.undoMove = () => { if (!isP2P) { document.querySelectorAll('.mate-tag').forEach(e => e.remove()); game.undo(); game.undo(); sync(undefined); say('Ход возвращён'); } };

window.hostP2P = () => {
  peer = new Peer();
  peer.on('open', id => { document.getElementById('myPeerId').innerText = 'Ваш ID: ' + id; isP2P = true; myColor = 'white'; game.reset(); cg.set({ orientation: 'white' }); sync(undefined); say('Ожидание друга...'); });
  peer.on('connection', c => { conn = c; bindP2P(); closeModals(); say('Друг вошёл • Ваш ход'); });
};

window.joinP2P = () => {
  const id = document.getElementById('joinInput').value.trim(); if (!id) return;
  peer = new Peer();
  peer.on('open', () => { conn = peer.connect(id); isP2P = true; myColor = 'black'; game.reset(); cg.set({ orientation: 'black' }); sync(undefined); bindP2P(); closeModals(); say('Подключено • Вы чёрные'); });
};

function bindP2P() { conn.on('data', uci => applyMove(uci)); }

setInterval(() => {
  if (!game || game.game_over()) return;
  if (game.turn() === 'w') wT = Math.max(0, wT - 1); else bT = Math.max(0, bT - 1);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  document.getElementById('wClk').innerText = fmt(wT); document.getElementById('bClk').innerText = fmt(bT);
  if (wT === 0 || bT === 0) say('Время вышло • Партия окончена');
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
      if (game.turn() === 'b') { acc.push(Math.max(20, Math.min(100, 100 - Math.max(0, (lastCp - wCp) / 3)))); document.getElementById('wAdv').innerText = 'Точность: ' + Math.round(acc.reduce((a, b) => a + b, 0) / acc.length) + '%'; lastCp = wCp; }
    }
    if (e.data.startsWith('bestmove') && !isP2P) {
      const m = e.data.split(' ')[1]; if (m && m !== '(none)') applyMove(m);
    }
  };

  cg = Chessground(document.getElementById('board'), {
    fen: game.fen(),
    animation: { enabled: true, duration: 280 },
    movable: { free: false, color: 'white', dests: dests(), events: { after: (o, d) => {
      const mv = game.move({ from: o, to: d, promotion: 'q' }); if (!mv) return;
      sync([o, d]);
      if (isP2P && conn) { conn.send(o + d); say(game.in_checkmate() ? 'МАТ • Вы победили!' : 'Ход соперника...'); return; }
      if (game.in_checkmate()) { tone('mate'); say('МАТ • Вы победили!'); return; }
      tone(mv.captured ? 'cap' : 'move');
      const bookMoves = BOOK[game.fen()];
      if (bookMoves) { setTimeout(() => applyMove(bookMoves[Math.floor(Math.random() * bookMoves.length)]), 280); return; }
      say('Stockfish думает...'); sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + document.getElementById('lvl').value);
    }}},
    premovable: { enabled: true }, drawable: { enabled: true }
  });
  window.cg = cg;
}
boot();


