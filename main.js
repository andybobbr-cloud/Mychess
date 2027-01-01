
const CHESS_CDN = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw==');
const SF_CDN    = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=');
const SVG_BASE  = atob('aHR0cHM6Ly91cGxvYWQud2lraW1lZGlhLm9yZy93aWtpcGVkaWEvY29tbW9ucy8=');
const PIECE_IMG = {
  wK:'4/42/Chess_klt45.svg', wQ:'1/15/Chess_qlt45.svg', wR:'7/72/Chess_rlt45.svg', wB:'b/b1/Chess_blt45.svg', wN:'7/70/Chess_nlt45.svg', wP:'4/45/Chess_plt45.svg',
  bK:'f/f0/Chess_kdt45.svg', bQ:'4/47/Chess_qdt45.svg', bR:'f/ff/Chess_rdt45.svg', bB:'9/98/Chess_bdt45.svg', bN:'e/ef/Chess_ndt45.svg', bP:'c/c7/Chess_pdt45.svg'
};

const load = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.onload = r; document.body.appendChild(s); });
let game, sf, peer, conn, btCh, mode = 'classic', myCol = 'white', flipped = false, selSq = null, lastMv = null, wT = 180, bT = 180, bot = BOTS.at(0), activeCourse = null;
const _ctx = new (window.AudioContext || window.webkitAudioContext)();

function sfx(type) {
  if (!document.getElementById('sfxOn').checked) return;
  if (_ctx.state === 'suspended') _ctx.resume();
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  o.type = type === 'mate' ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(type === 'mate' ? 320 : type === 'cap' ? 260 : 155, _ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(50, _ctx.currentTime + 0.09);
  g.gain.setValueAtTime(0.2, _ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + 0.09);
  o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(_ctx.currentTime + 0.09);
}

window.goTab = tab => {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('v-' + tab)?.classList.add('active');
  document.getElementById('nav-' + tab)?.classList.add('active');
  if (tab === 'prof') renderProf();
};
window.openM = id => document.getElementById(id)?.classList.add('open');
window.closeM = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
window.setLanguage = l => { window.curLang = l; document.body.dir = (l === 'ar' || l === 'he') ? 'rtl' : 'ltr'; document.querySelectorAll('[data-t]').forEach(el => el.innerText = t(el.getAttribute('data-t'))); };
window.setBoardThm = t => { if (t === 'pro' && !USER.pro) { openM('proM'); document.getElementById('bThm').value = 'brown'; return; } window.boardTheme = t; renderBoard(); };
window.toggleGold = on => { if (on && !USER.pro) { document.getElementById('gPcs').checked = false; openM('proM'); return; } window.goldPcs = on; renderBoard(); };
window.buyPro = () => { if (window.redeemCode) redeemCode(); };
window.renderProf = () => { document.getElementById('nickIn').value = USER.name; document.getElementById('profBadge').innerText = USER.dev ? 'DEV' : USER.ultra ? 'ULTRA' : USER.pro ? 'PRO' : 'FREE'; document.getElementById('profDetails').innerText = `Аккаунт: ${USER.loggedIn ? USER.email : 'Гость'}\nРейтинг Эло: ${USER.elo}\nПобед: ${USER.wins} • Поражений: ${USER.losses}\nУроков пройдено: ${USER.done.length}/${COURSES.length}`; };
window.pickBot = i => { bot = BOTS.at(i); closeM(); launchGame('classic'); };
window.pickCustomElo = () => { const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('cElo').value) || 250)); bot = { name: `Бот (${e})`, elo: e, blunder: e <= 400 ? 0.78 : e <= 900 ? 0.4 : 0.1, depth: e <= 900 ? 1 : 6 }; closeM(); launchGame('classic'); };
window.startCourse = i => { activeCourse = i; goTab('play'); launchGame('course'); };
window.openEditor = () => { if (!USER.pro) { openM('proM'); return; } goTab('play'); launchGame('editor'); };
window.backToModes = () => { document.getElementById('playMenu').style.display = 'flex'; document.getElementById('arenaBox').style.display = 'none'; };
const THEMES = { brown: Array.of('#f0d9b5','#b58863'), blue: Array.of('#dee3e6','#8ca2ad'), green: Array.of('#ebecd0','#779556'), pro: Array.of('#334155','#0f172a') };
window.boardTheme = 'brown'; window.goldPcs = false;

window.renderBoard = () => {
  const el = document.getElementById('board'); if (!el || !game) return;
  el.style.display = 'grid'; el.style.gridTemplateColumns = 'repeat(8, 1fr)'; el.style.aspectRatio = '1/1';
  el.innerHTML = '';
  const files = 'abcdefgh'.split(''), ranks = '87654321'.split('');
  if (flipped) { files.reverse(); ranks.reverse(); }
  const moves = selSq ? game.moves({ square: selSq, verbose: true }).map(m => m.to) : new Array();
  const cols = THEMES.hasOwnProperty(window.boardTheme) ? (window.boardTheme === 'blue' ? THEMES.blue : window.boardTheme === 'green' ? THEMES.green : window.boardTheme === 'pro' ? THEMES.pro : THEMES.brown) : THEMES.brown;

  ranks.forEach((r, ri) => {
    files.forEach((f, fi) => {
      const sq = f + r, isLight = (ri + fi) % 2 === 0;
      const cell = document.createElement('div');
      cell.style.background = isLight ? cols.at(0) : cols.at(1);
      cell.style.position = 'relative'; cell.style.display = 'flex'; cell.style.alignItems = 'center'; cell.style.justifyContent = 'center';
      if (lastMv && (lastMv.from === sq || lastMv.to === sq)) cell.style.boxShadow = 'inset 0 0 0 100px rgba(255,255,51,0.35)';
      if (selSq === sq) cell.style.boxShadow = 'inset 0 0 0 100px rgba(16,185,129,0.45)';
      const p = game.get(sq);
      if (p) {
        const img = document.createElement('img');
        const key = p.color + p.type.toUpperCase();
        img.src = SVG_BASE + (key === 'wK' ? PIECE_IMG.wK : key === 'wQ' ? PIECE_IMG.wQ : key === 'wR' ? PIECE_IMG.wR : key === 'wB' ? PIECE_IMG.wB : key === 'wN' ? PIECE_IMG.wN : key === 'wP' ? PIECE_IMG.wP : key === 'bK' ? PIECE_IMG.bK : key === 'bQ' ? PIECE_IMG.bQ : key === 'bR' ? PIECE_IMG.bR : key === 'bB' ? PIECE_IMG.bB : key === 'bN' ? PIECE_IMG.bN : PIECE_IMG.bP);
        img.style.width = '84%'; img.style.height = '84%'; img.style.pointerEvents = 'none';
        if (window.goldPcs && p.color === 'w') img.style.filter = 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.15)';
        if (game.in_checkmate() && p.type === 'k' && p.color === game.turn()) { img.style.transform = 'rotate(90deg)'; cell.style.background = '#991b1b'; }
        cell.appendChild(img);
      }
      if (moves.includes(sq)) {
        const dot = document.createElement('div');
        dot.style.width = p ? '85%' : '30%'; dot.style.height = p ? '85%' : '30%'; dot.style.borderRadius = '50%'; dot.style.position = 'absolute';
        dot.style.border = p ? '3px solid rgba(0,0,0,0.3)' : 'none'; dot.style.background = p ? 'transparent' : 'rgba(0,0,0,0.25)';
        cell.appendChild(dot);
      }
      cell.onclick = () => onSquareClick(sq);
      el.appendChild(cell);
    });
  });
  document.getElementById('wClk').classList.toggle('on', game.turn() === 'w');
  document.getElementById('bClk').classList.toggle('on', game.turn() === 'b');
};

function onSquareClick(sq) {
  if (mode === 'editor') {
    const cur = game.get(sq);
    if (!cur) game.put({ type: 'q', color: 'w' }, sq); else if (cur.color === 'w') game.put({ type: cur.type, color: 'b' }, sq); else game.remove(sq);
    renderBoard(); return;
  }
  if (game.game_over()) return;
  if (selSq) {
    const mv = game.move({ from: selSq, to: sq, promotion: 'q' }); selSq = null;
    if (mv) {
      lastMv = mv; renderBoard();
      if (mode === 'course') {
        const c = COURSES.at(activeCourse);
        if (c.sol === mv.from + mv.to) { sfx('mate'); document.getElementById('status').innerText = t('solved'); if (!USER.done.includes(activeCourse)) { USER.done.push(activeCourse); saveUser(); renderCourses(); } }
        else { document.getElementById('status').innerText = 'Попробуйте другой ход!'; setTimeout(() => { game.undo(); lastMv = null; renderBoard(); }, 450); }
        return;
      }
      if (game.in_checkmate()) { sfx('mate'); document.getElementById('status').innerText = t('mate'); USER.wins++; USER.elo += 12; saveUser(); return; }
      sfx(mv.captured ? 'cap' : 'move');
      if (mode === 'local') return;
      document.getElementById('status').innerText = t('think'); setTimeout(botMove, 300); return;
    }
  }
  const p = game.get(sq); if (p && p.color === game.turn()) selSq = sq;
  renderBoard();
}

function botMove() {
  if (game.game_over()) return;
  const ms = game.moves({ verbose: true }); if (!ms.length) return;
  if (Math.random() < bot.blunder) { const r = ms.at(Math.floor(Math.random() * ms.length)); game.move(r); lastMv = r; renderBoard(); sfx(r.captured ? 'cap' : 'move'); document.getElementById('status').innerText = t('turn'); return; }
  sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + bot.depth);
}

window.resetMatch = () => {
  if (!game) return; selSq = null; lastMv = null; wT = bT = 180;
  if (mode === 'course') { const c = COURSES.at(activeCourse); game.load(c.fen); document.getElementById('oppName').innerText = c.cat; document.getElementById('modeSub').innerText = c.title; document.getElementById('status').innerText = c.hint; flipped = game.turn() === 'b'; renderBoard(); return; }
  game.reset();
  const s = document.getElementById('sSel').value; myCol = s === 'rnd' ? (Math.random() < 0.5 ? 'white' : 'black') : s;
  flipped = myCol === 'black'; renderBoard(); document.getElementById('status').innerText = t('turn');
  if (((game.turn() === 'w' && myCol === 'black') || (game.turn() === 'b' && myCol === 'white')) && mode === 'classic') setTimeout(botMove, 350);
};
window.undoMv = () => { if (game) { game.undo(); if (mode === 'classic') game.undo(); selSq = null; lastMv = null; renderBoard(); } };
window.cg = { toggleOrientation: () => { flipped = !flipped; renderBoard(); } };

window.launchGame = async m => {
  mode = m; document.getElementById('playMenu').style.display = 'none'; document.getElementById('arenaBox').style.display = 'flex';
  document.getElementById('oppName').innerText = m === 'local' ? 'Игрок 2' : m === 'editor' ? 'Редактор PRO' : `${bot.name} (${bot.elo})`;
  document.getElementById('modeSub').innerText = m.toUpperCase();
  if (!game) {
    await load(CHESS_CDN); game = new Chess(); window.game = game;
    const blob = new Blob([`importScripts('${SF_CDN}');`], { type: 'application/javascript' });
    sf = new Worker(URL.createObjectURL(blob)); window.sf = sf;
    sf.onmessage = e => {
      if (typeof e.data !== 'string') return;
      if (e.data.includes('score cp')) { const raw = parseInt(e.data.split('score cp ').at(1)), wCp = game.turn() === 'w' ? raw : -raw; document.getElementById('evalTxt').innerText = 'Оценка: ' + (wCp >= 0 ? '+' : '') + (wCp / 100).toFixed(1); }
      if (e.data.startsWith('bestmove') && (mode === 'classic' || mode === '960' || mode === 'koth')) { const mv = e.data.split(' ').at(1); if (mv && mv !== '(none)') { lastMv = game.move({ from: mv.slice(0,2), to: mv.slice(2,4), promotion: 'q' }); renderBoard(); document.getElementById('status').innerText = game.in_checkmate() ? t('mate') : t('turn'); } }
    };
  }
  resetMatch();
};

function renderCourses() { const box = document.getElementById('courseList'); box.innerHTML = ''; COURSES.forEach((c, i) => { box.insertAdjacentHTML('beforeend', `<div class="card" onclick="startCourse(${i})"><b>${c.title}${USER.done.includes(i) ? ' ✅' : ''}</b><span>${c.cat} • ${c.hint}</span></div>`); }); }
const lSel = document.getElementById('lSel'); LANGS.forEach(p => lSel.insertAdjacentHTML('beforeend', `<option value="${p.at(0)}">${p.at(1)}</option>`));
const bList = document.getElementById('botList'); BOTS.forEach((b, i) => bList.insertAdjacentHTML('beforeend', `<div class="card" onclick="pickBot(${i})"><b>${b.name} • ${b.elo} Эло</b><span>${b.desc}</span></div>`));
renderCourses(); saveUser(); renderProf(); if (window.applyTierStyles) applyTierStyles();
