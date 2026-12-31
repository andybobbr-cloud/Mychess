const CDN = {
  cgJs:  atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvZGlzdC9jaGVzc2dyb3VuZC5taW4uanM='),
  cgCss: atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLmJhc2UuY3Nz'),
  cgBrd: atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLmJyb3duLmNzcw=='),
  cgPic: atob('aHR0cHM6Ly91bnBrZy5jb20vY2hlc3Nncm91bmRAOS4xLjEvYXNzZXRzL2NoZXNzZ3JvdW5kLmNidXJuZXR0LmNzcw=='),
  chJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sfJs:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM=')
};

[CDN.cgCss, CDN.cgBrd, CDN.cgPic].forEach(href => {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
});

const loadScript = src => new Promise(r => { const s = document.createElement('script'); s.src = src; s.onload = r; document.body.appendChild(s); });

let game, cg, sf, lastCp = 0, accuracyList = [];
const say = t => document.getElementById('status').innerText = t;

function getDests() {
  const dests = new Map();
  game.SQUARES.forEach(s => {
    const ms = game.moves({ square: s, verbose: true });
    if (ms.length) dests.set(s, ms.map(m => m.to));
  });
  return dests;
}

function updateBoardState(lastMove) {
  const turn = game.turn() === 'w' ? 'white' : 'black';
  cg.set({
    fen: game.fen(),
    turnColor: turn,
    check: game.in_check(),
    lastMove: lastMove,
    movable: { color: 'white', dests: game.game_over() ? new Map() : getDests() }
  });
  const h = game.history();
  document.getElementById('tape').innerText = h.length ? h.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ` : '') + m).join(' ') : '1. ...';
}

function evalMoveQuality(newCp) {
  const diff = lastCp - newCp;
  lastCp = newCp;
  let label = 'Отличный ход', score = 100;
  if (diff > 200) { label = 'Зевок (??)'; score = 20; }
  else if (diff > 90) { label = 'Ошибка (?)'; score = 50; }
  else if (diff > 40) { label = 'Неточность (?!)'; score = 75; }
  accuracyList.push(score);
  const avg = Math.round(accuracyList.reduce((a, b) => a + b, 0) / accuracyList.length);
  document.getElementById('moveEval').innerText = label;
  document.getElementById('accTxt').innerText = avg + '%';
}

window.resetGame = () => {
  game.reset(); lastCp = 0; accuracyList = [];
  document.getElementById('evFill').style.height = '50%';
  document.getElementById('evalTxt').innerText = '0.0';
  document.getElementById('moveEval').innerText = 'Точность: —';
  document.getElementById('accTxt').innerText = '100%';
  updateBoardState(undefined);
  say('Ваш ход (премувы и стрелки активны)');
};

window.undoMove = () => {
  game.undo(); game.undo();
  updateBoardState(undefined);
  say('Ход возвращён');
};

async function boot() {
  const [{ Chessground }] = await Promise.all([import(CDN.cgJs), loadScript(CDN.chJs)]);
  game = new Chess();

  const blob = new Blob([`importScripts('${CDN.sfJs}');`], { type: 'application/javascript' });
  sf = new Worker(URL.createObjectURL(blob));
  sf.onmessage = e => {
    if (typeof e.data !== 'string') return;
    if (e.data.includes('score cp')) {
      const rawCp = parseInt(e.data.split('score cp ')[1]);
      const whiteCp = game.turn() === 'w' ? rawCp : -rawCp;
      document.getElementById('evalTxt').innerText = (whiteCp >= 0 ? '+' : '') + (whiteCp / 100).toFixed(1);
      document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 + whiteCp / 15)) + '%';
      if (game.turn() === 'b') evalMoveQuality(whiteCp);
    }
    if (e.data.startsWith('bestmove')) {
      const m = e.data.split(' ')[1];
      if (m && m !== '(none)') {
        game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] || 'q' });
        updateBoardState([m.slice(0, 2), m.slice(2, 4)]);
        if (game.in_checkmate()) say('Мат • Победа Stockfish');
        else { say('Ваш ход'); cg.playPremove(); }
      }
    }
  };

  cg = Chessground(document.getElementById('board'), {
    fen: game.fen(),
    movable: {
      free: false,
      color: 'white',
      dests: getDests(),
      events: {
        after: (orig, dest) => {
          const mv = game.move({ from: orig, to: dest, promotion: 'q' });
          if (!mv) return;
          updateBoardState([orig, dest]);
          if (game.in_checkmate()) { say('Победа • Поставлен мат!'); return; }
          if (game.in_draw()) { say('Ничья'); return; }
          say('Stockfish анализирует...');
          sf.postMessage('position fen ' + game.fen());
          sf.postMessage('go depth ' + document.getElementById('lvl').value);
        }
      }
    },
    premovable: { enabled: true },
    drawable: { enabled: true }
  });
  window.cg = cg;
}

boot();

