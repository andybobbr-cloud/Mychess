const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9wZWVyanNAMy45LjMvZGlzdC9wZWVyanMubWluLmpz')
};

const lBase = document.createElement('link'); lBase.rel = 'stylesheet'; lBase.href = CDN.cgCss; document.head.appendChild(lBase);
let themeLink = document.createElement('link'); themeLink.rel = 'stylesheet'; document.head.appendChild(themeLink);

window.setBoardTheme = t => {
  if (t === 'pro' && !USER.pro) { openModal('proModal'); document.getElementById('brdTheme').value = 'brown'; return; }
  document.body.classList.toggle('board-pro', t === 'pro');
  themeLink.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + (t === 'pro' ? 'brown' : t) + '.css';
};
setBoardTheme('brown');

window.toggleProPieces = on => {
  if (on && !USER.pro) { document.getElementById('proPieces').checked = false; openModal('proModal'); return; }
  document.body.classList.toggle('pieces-pro', on);
};

const load = s => new Promise(r => { const e = document.createElement('script'); e.src = s; e.onload = r; document.body.appendChild(e); });
let game, cg, edCg, sf, peer, conn, btChar, curMode = 'classic', myColor = 'white', wT = 180, bT = 180;
let curBot = BOTS.at(0), customFen = null;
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
const say = t => document.getElementById('status').innerText = t;
window.selectBot = idx => { curBot = BOTS.at(idx); closeModals(); startMode('classic'); };
window.startCustomBot = () => {
  const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('customElo').value) || 250));
  const bl = e <= 350 ? 0.78 : e <= 750 ? 0.45 : e <= 1300 ? 0.18 : e <= 1900 ? 0.05 : 0;
  const dp = e <= 750 ? 1 : e <= 1300 ? 4 : e <= 1900 ? 10 : 15;
  curBot = { name: `Кастомный бот (${e})`, elo: e, style: 'Настраиваемый рейтинг', blunder: bl, depth: dp };
  closeModals(); startMode('classic');
};
window.startOpening = idx => {
  const op = OPENINGS.at(idx); customFen = op.fen; closeModals(); startMode('opening');
  document.getElementById('wAdv').innerText = `${op.eco}: ${op.name}`; say(op.desc);
};
window.openEditor = () => {
  if (!USER.pro) { openModal('proModal'); return; }
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('editorScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  if (!edCg) edCg = Chessground(document.getElementById('edBoard'), { fen: 'start', movable: { free: true, color: 'both' } });
};
window.edClear = () => edCg.set({ fen: '8/8/8/8/8/8/8/8' });
window.edStart = () => edCg.set({ fen: 'start' });
window.playFromEditor = () => { customFen = `${edCg.getFen()} ${document.getElementById('edTurn').value} - - 0 1`; startMode('custom'); };
window.startMode = mode => {
  curMode = mode;
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('editorScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  if (mode === 'local') { document.getElementById('oppAv').innerText = '2П'; document.getElementById('oppName').innerText = 'Игрок 2'; }
  else if (mode === 'p2p' || mode === 'bt') { document.getElementById('oppAv').innerText = mode.toUpperCase(); document.getElementById('oppName').innerText = 'Соперник'; }
  else { document.getElementById('oppAv').innerText = 'SF'; document.getElementById('oppName').innerText = `${curBot.name} (${curBot.elo})`; }
  restartMode();
};
function dests() { const d = new Map(); game.SQUARES.forEach(s => { const m = game.moves({ square: s, verbose: true }); if (m.length) d.set(s, m.map(x => x.to)); }); return d; }
function checkKothWin() { return curMode === 'koth' && 'e4,d4,e5,d5'.split(',').some(sq => game.get(sq)?.type === 'k'); }
function sync(lastMove) {
  const turn = game.turn() === 'w' ? 'white' : 'black', movColor = curMode === 'local' ? 'both' : myColor;
  cg.set({ fen: game.fen(), turnColor: turn, check: game.in_check(), lastMove, movable: { color: movColor, dests: (game.game_over() || checkKothWin()) ? new Map() : dests() } });
  const h = game.history(); document.getElementById('tape').innerText = h.length ? h.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + m).join(' ') : '1. ...';
  document.getElementById('wClk').classList.toggle('on', game.turn() === 'w'); document.getElementById('bClk').classList.toggle('on', game.turn() === 'b');
  if (game.in_checkmate()) setTimeout(triggerMate, 100);
}
function makeBotMove() {
  if (game.game_over() || checkKothWin()) return;
  const allMoves = game.moves({ verbose: true }); if (!allMoves.length) return;
  if (Math.random() < curBot.blunder) { const r = allMoves.at(Math.floor(Math.random() * allMoves.length)); applyMove(r.from + r.to + (r.promotion || '')); return; }
  sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + curBot.depth);
}
function applyMove(uci) {
  const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.at(4) || 'q' });
  sync([uci.slice(0, 2), uci.slice(2, 4)]);
  if (checkKothWin() || game.in_checkmate()) { tone('mate'); say(t('mate')); return; }
  tone(mv?.captured ? 'cap' : 'move'); say(t('turn')); cg.playPremove();
}
window.restartMode = () => {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove()); document.querySelectorAll('piece.mated').forEach(e => e.classList.remove('mated'));
  if (curMode === '960') game.load(gen960()); else if ((curMode === 'opening' || curMode === 'custom') && customFen) game.load(customFen); else game.reset();
  if (curMode !== 'p2p' && curMode !== 'bt') { const s = document.getElementById('sideSel').value; myColor = s === 'rnd' ? (Math.random() < 0.5 ? 'white' : 'black') : s; }
  wT = bT = parseInt(document.getElementById('tCtrl').value); document.getElementById('evFill').style.height = '50%';
  cg.set({ orientation: myColor }); sync(undefined); if (curMode !== 'opening') say(t('turn'));
  if (((game.turn() === 'w' && myColor === 'black') || (game.turn() === 'b' && myColor === 'white')) && curMode !== 'local' && curMode !== 'p2p' && curMode !== 'bt') setTimeout(makeBotMove, 350);
};
window.undoMove = () => { if (curMode !== 'p2p' && curMode !== 'bt') { document.querySelectorAll('.mate-tag').forEach(e => e.remove()); game.undo(); if (curMode !== 'local') game.undo(); sync(undefined); say(t('turn')); } };
window.connectBT = async () => {
  const st = document.getElementById('btStat'); if (!navigator.bluetooth) { st.innerText = 'Bluetooth недоступен'; return; }
  try {
    const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: ['0000ffe0-0000-1000-8000-00805f9b34fb'] });
    const srv = await dev.gatt.connect(), svc = await srv.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
    btChar = await svc.getCharacteristic('0000ffe1-0000-1000-8000-00805f9b34fb'); await btChar.startNotifications();
    btChar.addEventListener('characteristicvaluechanged', e => applyMove(new TextDecoder().decode(e.target.value)));
    myColor = 'white'; startMode('bt'); closeModals();
  } catch (err) { st.innerText = 'Отменено'; }
};
window.hostP2P = () => { peer = new Peer(); peer.on('open', id => { document.getElementById('myPeerId').innerText = 'ID: ' + id; myColor = 'white'; startMode('p2p'); say('...'); }); peer.on('connection', c => { conn = c; bindP2P(); closeModals(); say(t('turn')); }); };
window.joinP2P = () => { const id = document.getElementById('joinInput').value.trim(); if (!id) return; peer = new Peer(); peer.on('open', () => { conn = peer.connect(id); myColor = 'black'; startMode('p2p'); bindP2P(); closeModals(); say('OK'); }); };
function bindP2P() { conn.on('data', uci => applyMove(uci)); }
setInterval(() => {
  if (!game || game.game_over() || document.getElementById('gameScreen').style.display !== 'flex') return;
  if (game.turn() === 'w') wT = Math.max(0, wT - 1); else bT = Math.max(0, bT - 1);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  document.getElementById('wClk').innerText = fmt(wT); document.getElementById('bClk').innerText = fmt(bT);
}, 1000);
async function boot() {
  const [{ Chessground }] = await Promise.all([import(CDN.cgJs), load(CDN.chJs), load(CDN.prJs)]);
  game = new Chess(); const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data !== 'string') return;
    if (e.data.includes('score cp')) { const raw = parseInt(e.data.split('score cp ').at(1)), wCp = game.turn() === 'w' ? raw : -raw; document.getElementById('bAdv').innerText = (wCp >= 0 ? '+' : '') + (wCp / 100).toFixed(1); document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 + wCp / 15)) + '%'; }
    if (e.data.startsWith('bestmove') && curMode !== 'p2p' && curMode !== 'local' && curMode !== 'bt') { const m = e.data.split(' ').at(1); if (m && m !== '(none)') applyMove(m); }
  };
  cg = Chessground(document.getElementById('board'), {
    fen: game.fen(), animation: { enabled: true, duration: 260 },
    movable: { free: false, color: 'white', dests: dests(), events: { after: (o, d) => {
      const mv = game.move({ from: o, to: d, promotion: 'q' }); if (!mv) return; sync([o, d]);
      if (checkKothWin() || game.in_checkmate()) { tone('mate'); say(t('mate')); return; }
      tone(mv.captured ? 'cap' : 'move');
      if (curMode === 'local') { say(t('turn')); return; }
      if (curMode === 'p2p' && conn) { conn.send(o + d); say(t('think')); return; }
      if (curMode === 'bt' && btChar) { btChar.writeValue(new TextEncoder().encode(o + d)); say(t('think')); return; }
      say(t('think')); setTimeout(makeBotMove, 300);
    }}}, premovable: { enabled: true }, drawable: { enabled: true }
  });
  window.cg = cg;
}
boot();
