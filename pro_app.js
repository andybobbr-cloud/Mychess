const CDN = {
  cgJs:  atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  cgPic: atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLmNidXJuZXR0LmNzcw=='),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly91bnBrZy5jb20vcGVlcmpzQDEuNS4yL2Rpc3QvcGVlcmpzLm1pbi5qcw==')
};
const BOOK = {
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1': ['c7c5', 'e7e5', 'e7e6', 'c7c6', 'd7d6', 'g8f6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1': ['g8f6', 'd7d5', 'e7e6', 'f7f5', 'g7g6'],
  'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq - 0 1': ['e7e5', 'c7c5', 'g8f6', 'e7e6']
};

[CDN.cgCss, CDN.cgPic].forEach(h => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = h; document.head.appendChild(l); });
let themeLink = document.createElement('link'); themeLink.rel = 'stylesheet'; document.head.appendChild(themeLink);
window.setBoardTheme = t => { themeLink.href = atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + t + '.css'; };
setBoardTheme('brown');

const load = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.onload = r; document.body.appendChild(e); });
let game, cg, sf, peer, conn, myColor = 'white', isP2P = false, lastCp = 0, acc = [];
const _ctx = new (window.AudioContext || window.webkitAudioContext)();

function tone(cap) {
  if (!document.getElementById('sfxToggle').checked) return;
  if (_ctx.state === 'suspended') _ctx.resume();
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(cap ? 260 : 155, _ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(50, _ctx.currentTime + 0.08);
  g.gain.setValueAtTime(0.2, _ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + 0.08);
  o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(_ctx.currentTime + 0.08);
}

function pulseFX() {
  if (!document.getElementById('fxToggle').checked) return;
  const w = document.getElementById('cg-wrap'); w.classList.remove('fx-pulse'); void w.offsetWidth; w.classList.add('fx-pulse');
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
}

function applyBotMove(uci) {
  const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
  tone(mv?.captured); if (mv?.captured || game.in_checkmate()) pulseFX();
  sync([uci.slice(0, 2), uci.slice(2, 4)]);
  say(game.in_checkmate() ? 'Мат • Победа соперника' : 'Ваш ход');
  cg.playPremove();
}

window.resetGame = () => {
  isP2P = false; myColor = 'white'; game.reset(); lastCp = 0; acc = [];
  document.getElementById('evFill').style.height = '50%'; document.getElementById('moveEval').innerText = 'Оценка: 0.0';
  cg.set({ orientation: 'white' }); sync(undefined); say('Ваш ход');
};

window.undoMove = () => { if (!isP2P) { game.undo(); game.undo(); sync(undefined); say('Ход возвращён'); } };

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

function bindP2P() {
  conn.on('data', uci => applyBotMove(uci));
}

async function boot() {
  const [{ Chessground }] = await Promise.all([import(CDN.cgJs), load(CDN.chJs), load(CDN.prJs)]);
  game = new Chess();
  const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data !== 'string') return;
    if (e.data.includes('score cp')) {
      const raw = parseInt(e.data.split('score cp ')[1]), wCp = game.turn() === 'w' ? raw : -raw;
      document.getElementById('moveEval').innerText = 'Оценка: ' + (wCp >= 0 ? '+' : '') + (wCp / 100).toFixed(1);
      document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 + wCp / 15)) + '%';
      if (game.turn() === 'b') { acc.push(Math.max(20, Math.min(100, 100 - Math.max(0, (lastCp - wCp) / 3)))); document.getElementById('accTxt').innerText = Math.round(acc.reduce((a, b) => a + b, 0) / acc.length) + '%'; lastCp = wCp; }
    }
    if (e.data.startsWith('bestmove') && !isP2P) {
      const m = e.data.split(' ')[1]; if (m && m !== '(none)') applyBotMove(m);
    }
  };

  cg = Chessground(document.getElementById('board'), {
    fen: game.fen(),
    movable: { free: false, color: 'white', dests: dests(), events: { after: (o, d) => {
      const mv = game.move({ from: o, to: d, promotion: 'q' }); if (!mv) return;
      tone(mv.captured); if (mv.captured || game.in_checkmate()) pulseFX(); sync([o, d]);
      if (isP2P && conn) { conn.send(o + d); say(game.in_checkmate() ? 'Победа • Мат!' : 'Ход соперника...'); return; }
      if (game.in_checkmate()) { say('Победа • Мат!'); return; }
      const bookMoves = BOOK[game.fen()];
      if (bookMoves) { setTimeout(() => applyBotMove(bookMoves[Math.floor(Math.random() * bookMoves.length)]), 250); return; }
      say('Stockfish думает...'); sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + document.getElementById('lvl').value);
    }}},
    premovable: { enabled: true }, drawable: { enabled: true }
  });
  window.cg = cg;
}
boot();
