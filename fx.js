const style = document.createElement('style');
style.textContent = `
  .fx-badge { position: absolute; top: 2px; right: 2px; font-weight: 900; font-size: 13px; padding: 2px 5px; border-radius: 6px; z-index: 99; pointer-events: none; animation: popFx 0.5s cubic-bezier(.17,.89,.32,1.49); }
  .fx-brilliant { background: #06b6d4; color: #fff; box-shadow: 0 0 15px #06b6d4, 0 0 30px #22d3ee; }
  .fx-great { background: #10b981; color: #fff; box-shadow: 0 0 12px #10b981; }
  .fx-blunder { background: #ef4444; color: #fff; box-shadow: 0 0 15px #ef4444; animation: shakeFx 0.4s; }
  .fx-particle { position: absolute; width: 6px; height: 6px; border-radius: 50%; pointer-events: none; z-index: 98; animation: flyFx 0.7s ease-out forwards; }
  @keyframes popFx { 0% { transform: scale(0) rotate(-20deg); } 100% { transform: scale(1) rotate(0); } }
  @keyframes shakeFx { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
  @keyframes flyFx { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0); } }
`;
document.head.appendChild(style);

window.triggerMoveFX = function(square, type) {
  document.querySelectorAll('.fx-badge').forEach(e => e.remove());
  const sqEl = document.querySelector(`.square-${square}`);
  if (!sqEl) return;
  sqEl.style.position = 'relative';

  const map = {
    brilliant: { text: '!!', cls: 'fx-brilliant', color: '#22d3ee', count: 16 },
    great:     { text: '!',  cls: 'fx-great',     color: '#34d399', count: 10 },
    blunder:   { text: '??', cls: 'fx-blunder',   color: '#f87171', count: 8 }
  };
  const cfg = map[type];
  if (!cfg) return;

  const badge = document.createElement('div');
  badge.className = `fx-badge ${cfg.cls}`;
  badge.innerText = cfg.text;
  sqEl.appendChild(badge);

  for (let i = 0; i < cfg.count; i++) {
    const p = document.createElement('div');
    p.className = 'fx-particle';
    p.style.background = cfg.color;
    p.style.left = '50%'; p.style.top = '50%';
    const angle = (Math.PI * 2 * i) / cfg.count;
    const dist = 25 + Math.random() * 25;
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    sqEl.appendChild(p);
    setTimeout(() => p.remove(), 700);
  }
};
