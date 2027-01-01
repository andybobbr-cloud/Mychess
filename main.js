const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  prJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9wZWVyanNAMy45LjMvZGlzdC9wZWVyanMubWluLmpz')
};

const l1 = document.createElement('link'); l1.rel = 'stylesheet'; l1.href = CDN.cgCss; document.head.appendChild(l1);
let l2 = document.createElement('link'); l2.rel = 'stylesheet'; document.head.appendChild(l2);

window.setBoardThm = t => {
  if (t === 'pro' && !USER.pro) { openM('proM'); document.getElementById('bThm').value = 'brown'; return; }
  document.body.classList.toggle('board-pro', t === 'pro');
  l2.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + (t === 'pro' ? 'brown' : t) + '.css';
};
setBoardThm('brown');

window.toggleGold = on => {
  if (on && !USER.pro) { document.getElementById('gPcs').checked = false; openM('proM'); return; }
  document.body.classList.toggle('pieces-pro', on);
};

const load = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.onload = r; document.body.appendChild(s); });
let game, cg, sf, peer, conn, btCh, mode = 'classic', myCol = 'white', wT = 180, bT = 180;
let bot = BOTS.at(0), activeCourse = null;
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
window.setLanguage = l => {
  window.curLang = l;
  document.body.dir = (l === 'ar' || l === 'he') ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => el.innerText = t(el.getAttribute('data-t')));
};

window.buyPro = () => {
  if (document.getElementById('pCode').value.trim().toUpperCase() === 'FRIED2027') {
    USER.pro = true; saveUser(); closeM(); renderProf(); alert('FriedChess PRO активирован!');
  } else alert('Неверный промокод (для теста: FRIED2027)');
};

window.renderProf = () => {
  document.getElementById('nickIn').value = USER.name;
  document.getElementById('profBadge').innerText = USER.pro ? 'PRO' : 'FREE';
  document.getElementById('profDetails').innerText = `Рейтинг Эло: ${USER.elo}\nПобед: ${USER.wins} • Поражений: ${USER.losses}\nПройдено уроков: ${USER.done.length} из ${COURSES.length}`;
};

window.pickBot = i => { bot = BOTS.at(i); closeM(); launchGame('classic'); };
window.pickCustomElo = () => {
  const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('cElo').value) || 250));
  bot = { name: `Бот (${e})`, elo: e, blunder: e <= 400 ? 0.78 : e <= 900 ? 0.4 : 0.1, depth: e <= 900 ? 1 : 6 };
  closeM(); launchGame('classic');
};

window.startCourse = i => {
  activeCourse = i; goTab('play'); launchGame('course');
};

window.openEditor = () => {
  if (!USER.pro) { openM('proM'); return; }
  goTab('play'); launchGame('editor');
};

window.backToModes = () => {
  document.getElementById('playMenu').style.display = 'flex';
  document.getElementById('arenaBox').style.display = 'none';
};

function gen960() {
  const b = '________'.split('');
  const wP = '0246'.split('').map(Number), bP = '1357'.split('').map(Number);
  b[wP.at(Math.floor(Math.random()*4))] = 'B'; b[bP.at(Math.floor(Math.random()*4))] = 'B';
  const emp = () => b.map((v,i) => v==='_'?i:-1).filter(i=>i>=0);
  b[emp().at(Math.floor(Math.random()*6))] = 'Q'; b[emp().at(Math.floor(Math.random()*5))] = 'N'; b[emp().at(Math.floor(Math.random()*4))] = 'N';
  const rem = emp(); b[rem.at(0)] = 'R'; b[rem.at(1)] = 'K'; b[rem.at(2)] = 'R';
  return `${b.join('').toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${b.join('')} w KQkq - 0 1`;
}

function getDests() {
  const d = new Map();
  game.SQUARES.forEach(s => { const m = game.moves({ square: s, verbose: true }); if (m.length) d.set(s, m.map(x => x.to)); });
  return d;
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

function sync(lastMove) {
  const isEd = mode === 'editor';
  const turn = game.turn() === 'w' ? 'white' : 'black';
  const movCol = (mode === 'local' || isEd) ? 'both' : myCol;
  cg.set({ fen: game.fen(), turnColor: turn, check: game.in_check(), lastMove, movable: { free: isEd, color: movCol, dests: isEd ? undefined : (game.game_over() ? new Map() : getDests()) } });
  document.getElementById('wClk').classList.toggle('on', game.turn() === 'w');
  document.getElementById('bClk').classList.toggle('on', game.turn() === 'b');
  if (game.in_checkmate()) setTimeout(triggerMate, 100);
}

function botMove() {
  if (game.game_over()) return;
  const ms = game.moves({ verbose: true }); if (!ms.length) return;
  if (Math.random() < bot.blunder) {
    const r = ms.at(Math.floor(Math.random() * ms.length));
    applyUci(r.from + r.to + (r.promotion || '')); return;
  }
  sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + bot.depth);
}

function applyUci(uci) {
  const mv = game.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.at(4) || 'q' });
  sync([uci.slice(0, 2), uci.slice(2, 4)]);
  if (game.in_checkmate()) { sfx('mate'); document.getElementById('status').innerText = t('mate'); return; }
  sfx(mv?.captured ? 'cap' : 'move'); document.getElementById('status').innerText = t('turn'); cg.playPremove();
}

window.resetMatch = () => {
  document.querySelectorAll('.mate-tag').forEach(e => e.remove());
  document.querySelectorAll('piece.mated').forEach(e => e.classList.remove('mated'));
  wT = bT = 180;
  if (mode === '960') game.load(gen960());
  else if (mode === 'course') {
    const c = COURSES.at(activeCourse); game.load(c.fen);
    document.getElementById('oppName').innerText = c.cat;
    document.getElementById('modeSub').innerText = c.title;
    document.getElementById('status').innerText = c.hint;
    cg.set({ orientation: game.turn() === 'w' ? 'white' : 'black' }); sync(undefined); return;
  } else game.reset();
  if (mode !== 'p2p' && mode !== 'bt') { const s = document.getElementById('sSel').value; myCol = s === 'rnd' ? (Math.random() < 0.5 ? 'white' : 'black') : s; }
  cg.set({ orientation: myCol }); sync(undefined); document.getElementById('status').innerText = t('turn');
  if (((game.turn() === 'w' && myCol === 'black') || (game.turn() === 'b' && myCol === 'white')) && mode === 'classic') setTimeout(botMove, 350);
};

window.undoMv = () => { if (game && mode !== 'p2p') { document.querySelectorAll('.mate-tag').forEach(e => e.remove()); game.undo(); if (mode === 'classic') game.undo(); sync(undefined); } };

window.launchGame = async m => {
  mode = m;
  document.getElementById('playMenu').style.display = 'none';
  document.getElementById('arenaBox').style.display = 'flex';
  document.getElementById('oppName').innerText = m === 'local' ? 'Игрок 2' : m === 'editor' ? 'Редактор PRO' : `${bot.name} (${bot.elo})`;
  document.getElementById('modeSub').innerText = m.toUpperCase();
  if (!cg) {
    const [{ Chessground }] = await Promise.all([import(CDN.cgJs), load(CDN.chJs), load(CDN.prJs)]);
    game = new Chess();
    const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
    sf = new Worker(URL.createObjectURL(blob));
    sf.onmessage = e => {
      if (typeof e.data !== 'string') return;
      if (e.data.includes('score cp')) { const raw = parseInt(e.data.split('score cp ').at(1)), wCp = game.turn() === 'w' ? raw : -raw; document.getElementById('evalTxt').innerText = 'Оценка: ' + (wCp >= 0 ? '+' : '') + (wCp / 100).toFixed(1); }
      if (e.data.startsWith('bestmove') && (mode === 'classic' || mode === '960' || mode === 'koth')) { const mv = e.data.split(' ').at(1); if (mv && mv !== '(none)') applyUci(mv); }
    };
    cg = Chessground(document.getElementById('board'), {
      fen: 'start', animation: { enabled: true, duration: 250 },
      movable: { free: false, color: 'white', dests: getDests(), events: { after: (o, d) => {
        if (mode === 'editor') return;
        const mv = game.move({ from: o, to: d, promotion: 'q' }); if (!mv) return;
        sync([o, d]);
        if (mode === 'course') {
          const c = COURSES.at(activeCourse);
          if (c.sol === o + d) { sfx('mate'); document.getElementById('status').innerText = t('solved'); if (!USER.done.includes(activeCourse)) { USER.done.push(activeCourse); saveUser(); renderCourses(); } }
          else { document.getElementById('status').innerText = 'Попробуйте другой ход!'; setTimeout(() => { game.undo(); sync(undefined); }, 450); }
          return;
        }
        const kothWin = mode === 'koth' && 'e4,d4,e5,d5'.split(',').some(sq => game.get(sq)?.type === 'k');
        if (kothWin || game.in_checkmate()) { sfx('mate'); document.getElementById('status').innerText = t('mate'); USER.wins++; USER.elo += 12; saveUser(); return; }
        sfx(mv.captured ? 'cap' : 'move');
        if (mode === 'local') return;
        if (mode === 'p2p' && conn) { conn.send(o + d); document.getElementById('status').innerText = t('think'); return; }
        if (mode === 'bt' && btCh) { btCh.writeValue(new TextEncoder().encode(o + d)); return; }
        document.getElementById('status').innerText = t('think'); setTimeout(botMove, 300);
      }}}, premovable: { enabled: true }
    });
    window.cg = cg;
  }
  resetMatch();
};

window.p2pHost = () => { peer = new Peer(); peer.on('open', id => { document.getElementById('p2pId').innerText = 'ID: ' + id; myCol = 'white'; closeM(); goTab('play'); launchGame('p2p'); }); peer.on('connection', c => { conn = c; conn.on('data', u => applyUci(u)); }); };
window.p2pJoin = () => { const id = document.getElementById('p2pIn').value.trim(); if (!id) return; peer = new Peer(); peer.on('open', () => { conn = peer.connect(id); myCol = 'black'; conn.on('data', u => applyUci(u)); closeM(); goTab('play'); launchGame('p2p'); }); };
window.btConnect = async () => {
  if (!navigator.bluetooth) { document.getElementById('btSt').innerText = 'BLE недоступен'; return; }
  try {
    const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: ['0000ffe0-0000-1000-8000-00805f9b34fb'] });
    const srv = await dev.gatt.connect(), svc = await srv.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
    btCh = await svc.getCharacteristic('0000ffe1-0000-1000-8000-00805f9b34fb'); await btCh.startNotifications();
    btCh.addEventListener('characteristicvaluechanged', e => applyUci(new TextDecoder().decode(e.target.value)));
    myCol = 'white'; closeM(); goTab('play'); launchGame('bt');
  } catch (e) { document.getElementById('btSt').innerText = 'Отменено'; }
};

function renderCourses() {
  const box = document.getElementById('courseList'); box.innerHTML = '';
  COURSES.forEach((c, i) => {
    const ok = USER.done.includes(i) ? ' ✅' : '';
    box.insertAdjacentHTML('beforeend', `<div class="card" onclick="startCourse(${i})"><b>${c.title}${ok}</b><span>${c.cat} • ${c.hint}</span></div>`);
  });
}

setInterval(() => {
  if (!game || game.game_over() || document.getElementById('arenaBox').style.display !== 'flex' || mode === 'course' || mode === 'editor') return;
  if (game.turn() === 'w') wT = Math.max(0, wT - 1); else bT = Math.max(0, bT - 1);
  const fmt = s => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  document.getElementById('wClk').innerText = fmt(wT); document.getElementById('bClk').innerText = fmt(bT);
}, 1000);

const lSel = document.getElementById('lSel');
LANGS.forEach(p => lSel.insertAdjacentHTML('beforeend', `<option value="${p.at(0)}">${p.at(1)}</option>`));
const bList = document.getElementById('botList');
BOTS.forEach((b, i) => bList.insertAdjacentHTML('beforeend', `<div class="card" onclick="pickBot(${i})"><b>${b.name} • ${b.elo} Эло</b><span>${b.desc}</span></div>`));
renderCourses(); saveUser(); renderProf();
