const CDN = {
  cgJs:  atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=')
};

const l1 = document.createElement('link'); l1.rel = 'stylesheet'; l1.href = CDN.cgCss; document.head.appendChild(l1);
let l2 = document.createElement('link'); l2.rel = 'stylesheet'; document.head.appendChild(l2);
window.setBoardTheme = t => { l2.href = atob('aHR0cHM6Ly9jZG4uanNkZWxpdnIubmV0L25wbS9jaGVzc2dyb3VuZEAxMC4wLjIvYXNzZXRzL2NoZXNzZ3JvdW5kLg==') + (t === 'pro' ? 'brown' : t) + '.css'; };
setBoardTheme('brown');

const loadS = u => new Promise(r => { const s = document.createElement('script'); s.src = u; s.onload = r; document.body.appendChild(s); });
let game, cg, sf, curMode = 'classic', curBot = BOTS.at(0), customFen = null;

function getDests() {
  const d = new Map();
  game.SQUARES.forEach(s => { const m = game.moves({ square: s, verbose: true }); if (m.length) d.set(s, m.map(x => x.to)); });
  return d;
}

function syncBoard(lastMove) {
  if (!cg || !game) return;
  cg.set({ fen: game.fen(), turnColor: game.turn() === 'w' ? 'white' : 'black', check: game.in_check(), lastMove, movable: { color: curMode === 'local' ? 'both' : 'white', dests: game.game_over() ? new Map() : getDests() } });
  const h = game.history();
  document.getElementById('tape').innerText = h.length ? h.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + m).join(' ') : '1. ...';
}

function botTurn() {
  if (game.game_over()) return;
  const ms = game.moves({ verbose: true }); if (!ms.length) return;
  if (Math.random() < curBot.blunder) {
    const r = ms.at(Math.floor(Math.random() * ms.length));
    game.move(r); syncBoard([r.from, r.to]); document.getElementById('status').innerText = t('turn'); return;
  }
  sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + curBot.depth);
}

window.selectBot = i => { curBot = BOTS.at(i); closeModals(); startMode('classic'); };
window.startCustomBot = () => { const e = parseInt(document.getElementById('customElo').value) || 250; curBot = { name: `Бот (${e})`, elo: e, blunder: e <= 400 ? 0.78 : 0.2, depth: e <= 800 ? 1 : 6 }; closeModals(); startMode('classic'); };
window.startOpening = i => { const op = OPENINGS.at(i); customFen = op.fen; closeModals(); startMode('opening'); document.getElementById('status').innerText = op.desc; };
window.openEditor = () => { if (!USER.pro) { openModal('proModal'); return; } document.getElementById('homeScreen').style.display = 'none'; document.getElementById('editorScreen').style.display = 'flex'; document.getElementById('homeBtn').style.display = 'inline-block'; };
window.restartMode = () => { if (!game) return; if (curMode === 'opening' && customFen) game.load(customFen); else game.reset(); syncBoard(undefined); document.getElementById('status').innerText = t('turn'); };
window.undoMove = () => { if (game) { game.undo(); if (curMode !== 'local') game.undo(); syncBoard(undefined); } };

window.startMode = async mode => {
  curMode = mode;
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  document.getElementById('oppName').innerText = mode === 'local' ? 'Игрок 2' : `${curBot.name} (${curBot.elo})`;
  if (!cg) {
    const [{ Chessground }] = await Promise.all([import(CDN.cgJs), loadS(CDN.chJs)]);
    game = new Chess();
    const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
    sf = new Worker(URL.createObjectURL(blob));
    sf.onmessage = e => {
      if (typeof e.data === 'string' && e.data.startsWith('bestmove')) {
        const m = e.data.split(' ').at(1);
        if (m && m !== '(none)') { game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: 'q' }); syncBoard([m.slice(0, 2), m.slice(2, 4)]); document.getElementById('status').innerText = t('turn'); }
      }
    };
    cg = Chessground(document.getElementById('board'), {
      fen: 'start', animation: { enabled: true, duration: 250 },
      movable: { free: false, color: 'white', dests: getDests(), events: { after: (o, d) => {
        if (!game.move({ from: o, to: d, promotion: 'q' })) return;
        syncBoard([o, d]); if (game.in_checkmate()) { document.getElementById('status').innerText = t('mate'); return; }
        if (curMode !== 'local') { document.getElementById('status').innerText = t('think'); setTimeout(botTurn, 300); }
      }}}, premovable: { enabled: true }
    });
    window.cg = cg;
  }
  restartMode();
};
