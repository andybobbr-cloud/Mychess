const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CDN.css; document.head.appendChild(l);
const load = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.onload = r; document.body.appendChild(s); });
let game, board, sf, peer, conn, tab = 'play', pStyle = 'wiki', depth = 6, myCol = 'w', wT = 180, bT = 180, rushScore = 0, rushT = 60, pIdx = 0, lIdx = 0, viewPly = -1, stats = { gr: 0, bl: 0, tot: 0 };
const say = t => document.getElementById('uStat').innerText = t;
function changePieces(s) { pStyle = s; if (board && game) buildBoard(game.fen(), myCol === 'w' ? 'white' : 'black'); }
function renderBar() {
  const b = document.getElementById('modeBar'); document.getElementById('revBox').style.display = 'none';
  if (tab === 'play') b.innerHTML = `<select onchange="depth=+this.value;document.getElementById('oppName').innerText='Stockfish '+this.options[this.selectedIndex].text"><option value="2">800</option><option value="6" selected>1400</option><option value="11">2000</option><option value="15">2500</option></select><select onchange="wT=bT=+this.value"><option value="60">1+0</option><option value="180" selected>3+0</option><option value="600">10+0</option></select><button onclick="showReview()">Разбор</button><button onclick="if(board)board.flip()">Разворот</button>`;
  else if (tab === 'rush') b.innerHTML = `<button class="go" onclick="startRush()">Старт Штурм (60с)</button><button disabled>Счёт: ${rushScore}</button>`;
  else if (tab === 'lesson') b.innerHTML = `<select onchange="lIdx=+this.value;resetAll()">${CRS.map((x,i)=>`<option value="${i}" ${i===lIdx?'selected':''}>${x.title}</option>`).join('')}</select>`;
  else b.innerHTML = `<button onclick="hostP2P()">Создать ID</button><input id="pid" placeholder="ID друга"><button class="go" onclick="joinP2P()">Войти</button>`;
}
function showReview() {
  const acc = stats.tot ? Math.max(15, Math.min(99, Math.round(100 - (stats.bl * 18) + (stats.gr * 3)))) : 100;
  document.getElementById('accVal').innerText = acc + '%'; document.getElementById('grVal').innerText = stats.gr; document.getElementById('blVal').innerText = stats.bl;
  document.getElementById('revBox').style.display = 'flex';
}
function clearHints() { document.querySelectorAll('.sq-dot,.sq-cap').forEach(e => e.classList.remove('sq-dot','sq-cap')); }
function showHints(sq) { clearHints(); game.moves({ square: sq, verbose: true }).forEach(m => { const el = document.querySelector(`.square-${m.to}`); if (el) { el.style.position = 'relative'; el.classList.add(m.captured ? 'sq-cap' : 'sq-dot'); } }); }
function markMove(sq, cls, txt) { document.querySelectorAll('.mk').forEach(e => e.remove()); const el = document.querySelector(`.square-${sq}`); if (el) { el.style.position = 'relative'; el.insertAdjacentHTML('beforeend', `<div class="mk ${cls}">${txt}</div>`); } }
function syncUI(mv) {
  document.querySelectorAll('.sq-last,.sq-chk,.sq-mate').forEach(e => e.classList.remove('sq-last','sq-chk','sq-mate'));
  if (mv) { document.querySelector(`.square-${mv.from}`)?.classList.add('sq-last'); document.querySelector(`.square-${mv.to}`)?.classList.add('sq-last'); playFX(mv.to, !!mv.captured, game.in_checkmate()); }
  const b = game.board(), cnt = { w: {p:0,n:0,b:0,r:0,q:0}, b: {p:0,n:0,b:0,r:0,q:0} };
  for (let r=0; r<8; r++) for (let c=0; c<8; c++) {
    const p = b[r][c]; if (!p) continue;
    if (p.type !== 'k') cnt[p.color][p.type]++;
    if (p.type === 'k' && p.color === game.turn()) { const el = document.querySelector(`.square-${'abcdefgh'[c]+(8-r)}`); if (game.in_checkmate()) el?.classList.add('sq-mate'); else if (game.in_check()) el?.classList.add('sq-chk'); }
  }
  const val = { p:1, n:3, b:3, r:5, q:9 }; let wMat = 0, bMat = 0;
  for (let k in val) { wMat += cnt.w[k]*val[k]; bMat += cnt.b[k]*val[k]; }
  document.getElementById('wCap').innerText = wMat > bMat ? `+${wMat - bMat}` : ''; document.getElementById('bCap').innerText = bMat > wMat ? `+${bMat - wMat}` : '';
  const h = game.history(); viewPly = h.length - 1;
  document.getElementById('tape').innerText = h.length ? h.map((m,i)=>(i%2===0?`${i/2+1}. `:'')+m).join(' ') : '1. ...';
  document.getElementById('wClk').classList.toggle('on', game.turn()==='w'); document.getElementById('bClk').classList.toggle('on', game.turn()==='b');
}
function stepHist(dir) { const h = game.history({ verbose: true }); if (!h.length) return; viewPly = Math.max(-1, Math.min(h.length - 1, viewPly + dir)); const tmp = new Chess(); for (let i = 0; i <= viewPly; i++) tmp.move(h[i]); board.position(tmp.fen()); }
function setTab(t, btn) { tab = t; myCol = 'w'; document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderBar(); resetAll(); }
function startRush() { rushScore = 0; rushT = 60; pIdx = 0; renderBar(); resetAll(); }
function resetAll() {
  if (!game) return; clearHints(); document.querySelectorAll('.mk').forEach(e => e.remove()); stats = { gr: 0, bl: 0, tot: 0 }; wT = bT = 180; document.getElementById('evFill').style.height = '50%';
  if (tab === 'play' || tab === 'p2p') { game.reset(); buildBoard('start', myCol === 'w' ? 'white' : 'black'); say(myCol === 'w' ? 'Ваш ход' : 'Ожидание соперника'); }
  else if (tab === 'rush') { const p = PUZ[pIdx % PUZ.length]; game.load(p.fen); buildBoard(p.fen, game.turn()==='w'?'white':'black'); say(p.hint); }
  else { const ls = CRS[lIdx]; game.load(ls.fen); buildBoard(ls.fen, 'white'); say(ls.desc); }
  syncUI();
}
function hostP2P() { peer = new Peer(); peer.on('open', id => { myCol = 'w'; resetAll(); say('ID: ' + id); }); peer.on('connection', c => { conn = c; bindP2P(); say('Соперник подключён • Ваш ход'); }); }
function joinP2P() { const id = document.getElementById('pid').value.trim(); if (!id) return; peer = new Peer(); peer.on('open', () => { conn = peer.connect(id); myCol = 'b'; bindP2P(); resetAll(); say('Подключено • Вы чёрные'); }); }
function bindP2P() { conn.on('data', d => { const mv = game.move(d); board.position(game.fen()); sfx('move'); syncUI(mv); say(game.in_checkmate() ? 'Мат • Вы проиграли' : 'Ваш ход'); }); }
setInterval(() => {
  if (!game || game.game_over()) return;
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  if (tab === 'rush') { rushT = Math.max(0, rushT - 1); document.getElementById('wClk').innerText = fmt(rushT); if (rushT === 0) say(`Штурм окончен! Решено: ${rushScore}`); return; }
  if (tab !== 'play') return;
  if (game.turn() === 'w') wT = Math.max(0, wT - 1); else bT = Math.max(0, bT - 1);
  document.getElementById('wClk').innerText = fmt(wT); document.getElementById('bClk').innerText = fmt(bT);
}, 1000);
function buildBoard(fen, orient) {
  board = Chessboard('board', {
    draggable: true, position: fen, orientation: orient, pieceTheme: CDN.pieces[pStyle],
    onDragStart: (s, p) => { if (game.game_over() || !p.startsWith(game.turn())) return false; if (tab === 'p2p' && game.turn() !== myCol) return false; showHints(s); },
    onDrop: (s, t) => {
      clearHints(); const mv = game.move({ from: s, to: t, promotion: 'q' }); if (!mv) return 'snapback';
      sfx(game.in_check() ? 'check' : mv.captured ? 'cap' : 'move'); syncUI(mv);
      if (tab === 'rush') { if (PUZ[pIdx % PUZ.length].sol === s + t) { markMove(t, 'mk-br', '!!'); rushScore++; pIdx++; renderBar(); setTimeout(resetAll, 450); } else { markMove(t, 'mk-bl', '??'); setTimeout(() => { game.undo(); board.position(game.fen()); syncUI(); }, 400); } return; }
      if (tab === 'lesson') { if (CRS[lIdx].sol === s + t) { markMove(t, 'mk-br', '!!'); say('Урок пройден!'); } else { markMove(t, 'mk-bl', '??'); setTimeout(() => { game.undo(); board.position(game.fen()); syncUI(); }, 400); } return; }
      if (tab === 'p2p' && conn) { conn.send({ from: s, to: t, promotion: 'q' }); say(game.in_checkmate() ? 'Победа • Поставлен мат' : 'Ход соперника'); return; }
      stats.tot++;
      if (game.in_checkmate()) { markMove(t, 'mk-br', '!!'); stats.gr++; say('Победа • Поставлен мат'); showReview(); return; }
      if (mv.captured || game.in_check()) { markMove(t, 'mk-gr', '!'); stats.gr++; }
      say('Stockfish думает...'); sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + depth);
    },
    onSnapEnd: () => board.position(game.fen())
  });
}
async function init() {
  await load(CDN.jq); await load(CDN.cb); await load(CDN.ch); await load(CDN.pr);
  const blob = new Blob([`importScripts('${CDN.sf}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data !== 'string') return;
    if (e.data.includes('score cp')) { const cp = parseInt(e.data.split('score cp ')[1]); document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 - cp / 15)) + '%'; }
    if (e.data.startsWith('bestmove') && tab === 'play') {
      const m = e.data.split(' ')[1];
      if (m && m !== '(none)') { const mv = game.move({ from: m.slice(0,2), to: m.slice(2,4), promotion: m[4]||'q' }); board.position(game.fen()); sfx(game.in_check() ? 'check' : mv.captured ? 'cap' : 'move'); syncUI(mv); if (game.in_checkmate()) { say('Мат • Победа Stockfish'); showReview(); } else say('Ваш ход'); }
    }
  };
  game = new Chess(); renderBar(); resetAll();
}
init();


