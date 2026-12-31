const CDN = {
  css: atob('aHR0cHM6Ly91bnBrZy5jb20vQGNocmlzb2FrbWFuL2NoZXNzYm9hcmRqc0AxLjAuMC9kaXN0L2NoZXNzYm9hcmQtMS4wLjAubWluLmNzcw=='),
  jq:  atob('aHR0cHM6Ly9jb2RlLmpxdWVyeS5jb20vanF1ZXJ5LTMuNy4xLm1pbi5qcw=='),
  cb:  atob('aHR0cHM6Ly91bnBrZy5jb20vQGNocmlzb2FrbWFuL2NoZXNzYm9hcmRqc0AxLjAuMC9kaXN0L2NoZXNzYm9hcmQtMS4wLjAubWluLmpz'),
  ch:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sf:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  pr:  atob('aHR0cHM6Ly91bnBrZy5jb20vcGVlcmpzQDEuNS4yL2Rpc3QvcGVlcmpzLm1pbi5qcw=='),
  img: atob('aHR0cHM6Ly9jaGVzc2JvYXJkanMuY29tL2ltZy9jaGVzc3BpZWNlcy93aWtpcGVkaWEve3BpZWNlfS5wbmc=')
};

const PUZZLES = [
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', sol: ['h5f7'], hint: 'Атака на слабое поле f7 • Мат в 1 ход' },
  { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: ['d1d8'], hint: 'Мат по восьмой горизонтали' },
  { fen: 'r1b1k2r/ppppqppp/2n5/4P3/2B5/5N2/PPP2PPP/RN1Q1RK1 b kq - 0 7', sol: ['c6e5'], hint: 'Тактический захват центра' },
  { fen: '4r1k1/pp3ppp/2p5/8/3N4/2P5/PP3PPP/6K1 b - - 0 1', sol: ['e8e1'], hint: 'Линейный удар по первой горизонтали' }
];

const LESSONS = [
  { title: 'Дебют • Быстрый штурм пункта f7', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: ['h5f7'], text: 'Слон и ферзь нацелены на пункт f7. Завершите атаку.' },
  { title: 'Тактика • Двойной удар (Вилка)', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: ['d5c7'], text: 'Используйте геометрию коня для шаха с поля c7.' },
  { title: 'Эндшпиль • Вторжение по вертикали', fen: '4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1', sol: ['e2e7'], text: 'Захватите открытую линию и нейтрализуйте ладью.' }
];

let game, board, sf, peer, conn, mode = 'bot', depth = 6, pIdx = 0, lIdx = 0, rating = 1200;
let wTime = 180, bTime = 180, timerInt = null, myColor = 'w';
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type = 'sine', dur = 0.12) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.14, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
}

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = CDN.css; document.head.appendChild(css);
const loadJS = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.onload = r; document.body.appendChild(s); });

function setTheme(t) { document.body.className = t; }
function flipBoard() { if (board) board.flip(); }

function renderControls() {
  const c = document.getElementById('controls');
  document.getElementById('clockBar').style.display = mode === 'bot' ? 'flex' : 'none';
  if (mode === 'bot') {
    c.innerHTML = `<select onchange="depth=+this.value"><option value="2">Stockfish • Новичок (800)</option><option value="6" selected>Stockfish • Любитель (1400)</option><option value="11">Stockfish • Мастер (2000)</option><option value="15">Stockfish • Гроссмейстер (2500)</option></select>
    <select onchange="setClock(+this.value)"><option value="60">Bullet 1+0</option><option value="180" selected>Blitz 3+0</option><option value="600">Rapid 10+0</option><option value="0">Без контроля</option></select>`;
  } else if (mode === 'puzzle') {
    c.innerHTML = `<span>Тактический рейтинг: <b>${rating}</b></span><span>Задача №${pIdx + 1}</span>`;
  } else if (mode === 'lesson') {
    c.innerHTML = `<select onchange="lIdx=+this.value;restartCurrent()">${LESSONS.map((l, i) => `<option value="${i}" ${i===lIdx?'selected':''}>${l.title}</option>`).join('')}</select>`;
  } else {
    c.innerHTML = `<button onclick="hostP2P()">Создать комнату</button><input id="joinId" placeholder="ID комнаты" style="width:110px;padding:7px;border-radius:8px;border:1px solid #2d323b;background:#0f1115;color:#fff"><button onclick="joinP2P()">Подключиться</button>`;
  }
}

function setClock(sec) {
  clearInterval(timerInt); wTime = bTime = sec; updateClockUI();
  if (!sec) return;
  timerInt = setInterval(() => {
    if (!game || game.game_over() || mode !== 'bot') return;
    if (game.turn() === 'w') wTime--; else bTime--;
    updateClockUI();
    if (wTime <= 0 || bTime <= 0) { clearInterval(timerInt); setStatus('Время истекло • Партия завершена'); playTone(150, 'sawtooth', 0.35); }
  }, 1000);
}

function updateClockUI() {
  const fmt = s => `${String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')}:${String(Math.max(0,s)%60).padStart(2,'0')}`;
  document.getElementById('wClock').innerText = fmt(wTime);
  document.getElementById('bClock').innerText = fmt(bTime);
  document.getElementById('wClock').classList.toggle('active', game && game.turn() === 'w');
  document.getElementById('bClock').classList.toggle('active', game && game.turn() === 'b');
}

function setStatus(t) { document.getElementById('status').innerText = t; }

function showFX(sq, type) {
  document.querySelectorAll('.fx-badge').forEach(e => e.remove());
  const el = document.querySelector(`.square-${sq}`); if (!el) return;
  el.style.position = 'relative';
  const w = document.createElement('div'); w.className = 'shockwave'; el.appendChild(w); setTimeout(() => w.remove(), 700);
  const b = document.createElement('div');
  b.className = `fx-badge fx-${type}`;
  b.innerText = type === 'brilliant' ? '!!' : type === 'great' ? '!' : '??';
  el.appendChild(b);
}

function updateKingEffects() {
  document.querySelectorAll('.king-check, .king-mate').forEach(e => e.classList.remove('king-check', 'king-mate'));
  const brd = game.board(); let kSq = null;
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++)
    if (brd[r][c] && brd[r][c].type === 'k' && brd[r][c].color === game.turn()) kSq = 'abcdefgh'[c] + (8 - r);
  if (!kSq) return;
  const el = document.querySelector(`.square-${kSq}`);
  if (game.in_checkmate()) { el.classList.add('king-mate'); playTone(520, 'triangle', 0.4); }
  else if (game.in_check()) { el.classList.add('king-check'); playTone(220, 'sawtooth', 0.25); }
}

function switchMode(m, el) {
  mode = m; myColor = 'w';
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderControls(); restartCurrent();
}

function restartCurrent() {
  document.querySelectorAll('.fx-badge').forEach(e => e.remove());
  document.querySelectorAll('.king-check, .king-mate').forEach(e => e.classList.remove('king-check', 'king-mate'));
  if (mode === 'bot' || mode === 'p2p') {
    game.reset(); board.orientation(myColor === 'w' ? 'white' : 'black'); board.start();
    if (mode === 'bot') setClock(180);
    setStatus(myColor === 'w' ? 'Ход белых • Ваша очередь' : 'Ожидание хода соперника');
  } else if (mode === 'puzzle') {
    const p = PUZZLES[pIdx % PUZZLES.length];
    game.load(p.fen); board.orientation(game.turn() === 'w' ? 'white' : 'black'); board.position(p.fen);
    setStatus(p.hint); renderControls();
  } else if (mode === 'lesson') {
    const l = LESSONS[lIdx];
    game.load(l.fen); board.orientation('white'); board.position(l.fen);
    setStatus(l.text);
  }
}

function undoAction() {
  if (mode !== 'bot') return;
  game.undo(); game.undo(); board.position(game.fen()); updateKingEffects(); setStatus('Ход возвращён');
}

function hostP2P() {
  peer = new Peer();
  peer.on('open', id => { myColor = 'w'; restartCurrent(); setStatus('Код комнаты: ' + id); });
  peer.on('connection', c => { conn = c; setupConn(); setStatus('Соперник в комнате • Ход белых'); });
}

function joinP2P() {
  const id = document.getElementById('joinId').value.trim(); if (!id) return;
  peer = new Peer();
  peer.on('open', () => { conn = peer.connect(id); myColor = 'b'; setupConn(); restartCurrent(); setStatus('Подключено • Вы играете чёрными'); });
}

function setupConn() {
  conn.on('data', d => {
    game.move(d); board.position(game.fen()); playTone(340); updateKingEffects();
    setStatus(game.in_checkmate() ? 'Мат • Партия завершена' : 'Ваш ход');
  });
}

async function init() {
  await loadJS(CDN.jq); await loadJS(CDN.cb); await loadJS(CDN.ch); await loadJS(CDN.pr);
  const blob = new Blob([`importScripts('${CDN.sf}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data === 'string' && e.data.startsWith('bestmove') && mode === 'bot') {
      const m = e.data.split(' ')[1];
      if (m && m !== '(none)') {
        game.move({ from: m.slice(0,2), to: m.slice(2,4), promotion: m[4] || 'q' });
        board.position(game.fen()); playTone(320); updateKingEffects(); updateClockUI();
        setStatus(game.in_checkmate() ? 'Мат • Победа Stockfish' : 'Ход белых • Ваша очередь');
      }
    }
  };

  game = new Chess();
  board = Chessboard('board', {
    draggable: true, position: 'start', pieceTheme: CDN.img,
    onDragStart: (s, p) => !game.game_over() && p.startsWith(game.turn()) && (mode !== 'p2p' || game.turn() === myColor),
    onDrop: (s, t) => {
      const uci = s + t;
      const move = game.move({ from: s, to: t, promotion: 'q' });
      if (!move) return 'snapback';
      playTone(move.captured ? 480 : 380);
      updateKingEffects();

      if (mode === 'puzzle') {
        const p = PUZZLES[pIdx % PUZZLES.length];
        if (p.sol.includes(uci)) {
          showFX(t, 'brilliant'); rating += 15; pIdx++;
          setStatus('Точное решение (+15) • Нажмите «Новая партия»');
        } else {
          showFX(t, 'blunder'); rating = Math.max(400, rating - 10);
          setStatus('Неточный ход • Попробуйте другой вариант'); setTimeout(() => { game.undo(); board.position(game.fen()); }, 400);
        }
        renderControls(); return;
      }

if (mode === 'lesson') {
const l = LESSONS[lIdx];
if (l.sol.includes(uci)) { showFX(t, 'brilliant'); setStatus('Урок завершён • Выберите следующую тему'); }
else { showFX(t, 'blunder'); setTimeout(() => { game.undo(); board.position(game.fen()); }, 400); }
return;
}
if (mode === 'p2p' && conn) {
conn.send({ from: s, to: t, promotion: 'q' });
setStatus(game.in_checkmate() ? 'Победа • Поставлен мат' : 'Ход соперника');
return;
}
if (game.in_checkmate()) { showFX(t, 'brilliant'); setStatus('Победа • Поставлен мат'); return; }
if (move.captured || game.in_check()) showFX(t, 'great');
updateClockUI(); setStatus('Stockfish рассчитывает ответ...');
sf.postMessage('position fen ' + game.fen());
sf.postMessage('go depth ' + depth);
},
onSnapEnd: () => board.position(game.fen())
});
renderControls(); setClock(180); setStatus('Ход белых • Ваша очередь');
}
init();
