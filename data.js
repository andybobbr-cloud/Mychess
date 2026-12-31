window.CDN = {
  css: atob('aHR0cHM6Ly91bnBrZy5jb20vQGNocmlzb2FrbWFuL2NoZXNzYm9hcmRqc0AxLjAuMC9kaXN0L2NoZXNzYm9hcmQtMS4wLjAubWluLmNzcw=='),
  jq:  atob('aHR0cHM6Ly9jb2RlLmpxdWVyeS5jb20vanF1ZXJ5LTMuNy4xLm1pbi5qcw=='),
  cb:  atob('aHR0cHM6Ly91bnBrZy5jb20vQGNocmlzb2FrbWFuL2NoZXNzYm9hcmRqc0AxLjAuMC9kaXN0L2NoZXNzYm9hcmQtMS4wLjAubWluLmpz'),
  ch:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvY2hlc3MuanMvMC4xMC4zL2NoZXNzLm1pbi5qcw=='),
  sf:  atob('aHR0cHM6Ly9jZG5qcy5jbG91ZGZsYXJlLmNvbS9hamF4L2xpYnMvc3RvY2tmaXNoLmpzLzEwLjAuMi9zdG9ja2Zpc2guanM='),
  pr:  atob('aHR0cHM6Ly91bnBrZy5jb20vcGVlcmpzQDEuNS4yL2Rpc3QvcGVlcmpzLm1pbi5qcw=='),
  pieces: {
    wiki:  atob('aHR0cHM6Ly9jaGVzc2JvYXJkanMuY29tL2ltZy9jaGVzc3BpZWNlcy93aWtpcGVkaWEve3BpZWNlfS5wbmc='),
    alpha: atob('aHR0cHM6Ly9jaGVzc2JvYXJkanMuY29tL2ltZy9jaGVzc3BpZWNlcy9hbHBoYS97cGllY2V9LnBuZw=='),
    uscf:  atob('aHR0cHM6Ly9jaGVzc2JvYXJkanMuY29tL2ltZy9jaGVzc3BpZWNlcy91c2NmL3twaWVjZX0ucG5n')
  }
};
window.PUZ = [
  { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', sol: 'h5f7', hint: 'Атака пункта f7 • Мат в 1 ход' },
  { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Слабость восьмой горизонтали' },
  { fen: '4r1k1/pp3ppp/2p5/8/3N4/2P5/PP3PPP/6K1 b - - 0 1', sol: 'e8e1', hint: 'Линейный мат по первой линии' },
  { fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Спёртый мат конём в углу' }
];
window.CRS = [
  { title: 'Дебют • Быстрый штурм f7', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', desc: 'Слон и ферзь нацелены на f7. Нанесите удар.' },
  { title: 'Тактика • Коневая вилка', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', desc: 'Используйте прыжок коня на c7 для шаха.' },
  { title: 'Эндшпиль • Захват линии', fen: '4k3/4r3/8/8/8/8/4R3/4K3 w - - 0 1', sol: 'e2e7', desc: 'Захватите открытую вертикаль.' }
];
const _ctx = new (window.AudioContext || window.webkitAudioContext)();
window.sfx = function(type) {
  if (_ctx.state === 'suspended') _ctx.resume();
  const o = _ctx.createOscillator(), g = _ctx.createGain();
  o.type = type === 'check' ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(type === 'cap' ? 280 : type === 'check' ? 190 : 160, _ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(55, _ctx.currentTime + 0.09);
  g.gain.setValueAtTime(0.22, _ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, _ctx.currentTime + 0.09);
  o.connect(g); g.connect(_ctx.destination); o.start(); o.stop(_ctx.currentTime + 0.09);
};
window.fxOn = true;
window.toggleFX = function(btn) { window.fxOn = !window.fxOn; btn.innerText = window.fxOn ? 'Эффекты: ВКЛ' : 'Эффекты: ВЫКЛ'; btn.style.borderColor = window.fxOn ? 'var(--accent)' : 'var(--border)'; };
window.playFX = function(sq, cap, mate) {
  if (!window.fxOn || !sq) return;
  const cell = document.querySelector(`.square-${sq}`), wrap = document.getElementById('bwrap');
  if (!cell) return; cell.style.position = 'relative';
  if (cap || mate) {
    if (wrap) { wrap.classList.remove('board-shake'); void wrap.offsetWidth; wrap.classList.add('board-shake'); }
    const r = document.createElement('div'); r.className = 'fx-ring'; if (mate) r.style.borderColor = '#facc15';
    cell.appendChild(r); setTimeout(() => r.remove(), 450);
    for (let i = 0; i < (mate ? 24 : 12); i++) {
      const sp = document.createElement('div'); sp.className = 'fx-spark';
      sp.style.background = mate ? (i % 2 ? '#facc15' : '#ef4444') : '#38bdf8';
      sp.style.left = '50%'; sp.style.top = '50%';
      const a = (Math.PI * 2 * i) / (mate ? 24 : 12), d = (mate ? 35 : 22) + Math.random() * 20;
      sp.style.setProperty('--x', Math.cos(a) * d + 'px'); sp.style.setProperty('--y', Math.sin(a) * d + 'px');
      cell.appendChild(sp); setTimeout(() => sp.remove(), 600);
    }
  }
  if (mate) { const b = document.createElement('div'); b.className = 'mate-beam'; cell.appendChild(b); }
};
