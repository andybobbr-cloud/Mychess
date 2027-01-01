const CHESS_CDN = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw==');
const SF_CDN    = atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=');
const SVG_BASE  = atob('aHR0cHM6Ly91cGxvYWQud2lraW1lZGlhLm9yZy93aWtpcGVkaWEvY29tbW9ucy8=');
const P_IMG = { wK:'4/42/Chess_klt45.svg', wQ:'1/15/Chess_qlt45.svg', wR:'7/72/Chess_rlt45.svg', wB:'b/b1/Chess_blt45.svg', wN:'7/70/Chess_nlt45.svg', wP:'4/45/Chess_plt45.svg', bK:'f/f0/Chess_kdt45.svg', bQ:'4/47/Chess_qdt45.svg', bR:'f/ff/Chess_rdt45.svg', bB:'9/98/Chess_bdt45.svg', bN:'e/ef/Chess_ndt45.svg', bP:'c/c7/Chess_pdt45.svg' };
const THEMES = { brown: Array.of('#f0d9b5','#b58863'), blue: Array.of('#dee3e6','#8ca2ad'), green: Array.of('#ebecd0','#779556'), pro: Array.of('#334155','#0f172a') };

const TIMES = Array.of(
  { id:'0.25+0', name:'⚡ Ультрапуля 15с', sec:15, inc:0 }, { id:'1+0', name:'🚀 Пуля 1+0', sec:60, inc:0 },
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

let game = null, sf = null, mode = 'classic', myCol = 'white', flipped = false, selSq = null, lastMv = null;
let bot = BOTS.at(0), activeCourse = 0, boardTheme = 'brown', goldPcs = false, curTime = TIMES.at(4), wSec = 180, bSec = 180, checksW = 0, checksB = 0;

window.goTab = tab => { document.querySelectorAll('.view').forEach(v => v.classList.remove('active')); document.querySelectorAll('.nav-btn').forEach(n => n.classList.remove('active')); document.getElementById('v-' + tab)?.classList.add('active'); document.getElementById('nav-' + tab)?.classList.add('active'); if (tab === 'prof') renderProf(); };
window.openM = id => document.getElementById(id)?.classList.add('open');
window.closeM = () => document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
window.setLanguage = l => { window.curLang = l; document.body.dir = (l === 'ar' || l === 'he') ? 'rtl' : 'ltr'; document.querySelectorAll('[data-t]').forEach(el => el.innerText = t(el.getAttribute('data-t'))); };
window.setBoardThm = th => { if (th === 'pro' && !USER.pro) { openM('proM'); return; } boardTheme = th; renderBoard(); };
window.toggleGold = on => { if (on && !USER.pro) { document.getElementById('gPcs').checked = false; openM('proM'); return; } goldPcs = on; renderBoard(); };
window.renderProf = () => { document.getElementById('nickIn').value = USER.name; document.getElementById('profBadge').innerText = USER.dev ? 'DEV' : USER.ultra ? 'ULTRA' : USER.pro ? 'PRO' : 'FREE'; document.getElementById('profDetails').innerText = `Аккаунт: ${USER.loggedIn ? USER.email : 'Гость'}\nЭло: ${USER.elo} • Побед: ${USER.wins} / Поражений: ${USER.losses}\nУроков: ${USER.done.length}/105`; };
window.pickBot = i => { bot = BOTS.at(i); closeM(); launchGame('classic'); };
window.pickCustomElo = () => { const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('cElo').value) || 250)); bot = { name: `Бот (${e})`, elo: e, blunder: e <= 400 ? 0.78 : 0.2, depth: e <= 800 ? 1 : 6 }; closeM(); launchGame('classic'); };
window.startCourse = i => { activeCourse = i; goTab('play'); launchGame('course'); };
window.openEditor = () => { if (!USER.pro) { openM('proM'); return; } goTab('play'); launchGame('editor'); };
window.backToModes = () => { document.getElementById('playMenu').style.display = 'flex'; document.getElementById('arenaBox').style.display = 'none'; };
function renderBoard() {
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
      if (selSq === sq) cell.style.boxShadow = 'inset 0 0 0 100px rgba(16,185,129,.45)';
      const p = game ? game.get(sq) : null;
      if (p) {
        const k = p.color + p.type.toUpperCase();
        const img = document.createElement('img');
        img.src = SVG_BASE + (k === 'wK' ? P_IMG.wK : k === 'wQ' ? P_IMG.wQ : k === 'wR' ? P_IMG.wR : k === 'wB' ? P_IMG.wB : k === 'wN' ? P_IMG.wN : k === 'wP' ? P_IMG.wP : k === 'bK' ? P_IMG.bK : k === 'bQ' ? P_IMG.bQ : k === 'bR' ? P_IMG.bR : k === 'bB' ? P_IMG.bB : k === 'bN' ? P_IMG.bN : P_IMG.bP);
        img.onerror = function() { this.remove(); cell.innerHTML += `<span style="font-size:32px;color:${p.color === 'w' ? '#fff' : '#000'}">${k === 'wK' ? '♔' : k === 'wQ' ? '♕' : k === 'wR' ? '♖' : k === 'wB' ? '♗' : k === 'wN' ? '♘' : k === 'wP' ? '♙' : k === 'bK' ? '♚' : k === 'bQ' ? '♛' : k === 'bR' ? '♜' : k === 'bB' ? '♝' : k === 'bN' ? '♞' : '♟'}</span>`; };
        if (goldPcs && p.color === 'w') img.style.filter = 'sepia(1) saturate(4) hue-rotate(5deg) brightness(1.15)';
        if (game && game.in_checkmate() && p.type === 'k' && p.color === game.turn()) { img.style.transform = 'rotate(90deg)'; cell.style.background = '#991b1b'; }
        cell.appendChild(img);
      }
      if (moves.includes(sq)) { const d = document.createElement('div'); d.className = p ? 'cap-ring' : 'dot'; cell.appendChild(d); }
      cell.onclick = () => onSqClick(sq);
      el.appendChild(cell);
    });
  });
}

function handleVariantRules(mv) {
  if (mode === 'atomic' && mv.captured) {
    const fIdx = 'abcdefgh'.indexOf(mv.to.at(0)), rIdx = '12345678'.indexOf(mv.to.at(1));
    for (let df = -1; df <= 1; df++) for (let dr = -1; dr <= 1; dr++) {
      const nf = 'abcdefgh'.at(fIdx + df), nr = '12345678'.at(rIdx + dr);
      if (nf && nr) { const p = game.get(nf + nr); if (p && (p.type !== 'p' || (df === 0 && dr === 0))) game.remove(nf + nr); }
    }
  }
  if (mode === '3check' && game.in_check()) {
    if (game.turn() === 'b') checksW++; else checksB++;
    document.getElementById('modeSub').innerText = `Шахи: ${checksW} - ${checksB}`;
    if (checksW >= 3 || checksB >= 3) { document.getElementById('status').innerText = 'ПОБЕДА (3 ШАХА)!'; return true; }
  }
  if (mode === 'koth' && 'e4,d4,e5,d5'.split(',').some(s => game.get(s)?.type === 'k')) { document.getElementById('status').innerText = 'ЦАРЬ ГОРЫ • ПОБЕДА!'; return true; }
  if (mode === 'racing' && 'a8,b8,c8,d8,e8,f8,g8,h8'.split(',').some(s => game.get(s)?.type === 'k')) { document.getElementById('status').innerText = 'ГОНКА КОРОЛЕЙ • ФИНИШ!'; return true; }
  return false;
}
