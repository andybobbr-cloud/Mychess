const style = document.createElement('style');
style.textContent = `
  .fx-badge { position: absolute; top: 2px; right: 2px; font-weight: 900; font-size: 13px; padding: 2px 5px; border-radius: 6px; z-index: 99; pointer-events: none; animation: popFx 0.5s cubic-bezier(.17,.89,.32,1.49); }
  .fx-brilliant { background: #06b6d4; color: #fff; box-shadow: 0 0 15px #06b6d4, 0 0 30px #22d3ee; }
  .fx-great { background: #10b981; color: #fff; box-shadow: 0 0 12px #10b981; }
  .fx-blunder { background: #ef4444; color: #fff; box-shadow: 0 0 15px #ef4444; animation: shakeFx 0.4s; }
  .fx-particle { position: absolute; width: 6px; height: 6px; border-radius: 50%; pointer-events: none; z-index: 98; animation: flyFx 0.8s ease-out forwards; }
  .king-fire { box-shadow: inset 0 0 18px #ff4500, 0 0 20px #ff8c00 !important; animation: firePulse 0.6s infinite alternate; }
  .king-fire::after { content: '🔥'; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); font-size: 26px; pointer-events: none; z-index: 95; animation: flameUp 0.5s infinite alternate; }
  .king-defeat img { animation: kingFall 0.8s forwards; filter: drop-shadow(0 0 10px red); }
  .king-defeat::after { content: '💥👑'; position: absolute; top: 10%; left: 50%; transform: translateX(-50%); font-size: 28px; z-index: 100; animation: crownFly 1s ease-out forwards; }
  @keyframes popFx { 0% { transform: scale(0) rotate(-20deg); } 100% { transform: scale(1) rotate(0); } }
  @keyframes shakeFx { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
  @keyframes flyFx { 0% { opacity: 1; transform: translate(0, 0) scale(1); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0); } }
  @keyframes firePulse { from { background-color: rgba(255, 69, 0, 0.35); } to { background-color: rgba(255, 165, 0, 0.65); } }
  @keyframes flameUp { from { transform: translateX(-50%) scale(0.9); } to { transform: translateX(-50%) scale(1.2); } }
  @keyframes kingFall { 0% { transform: rotate(0); } 100% { transform: rotate(90deg) translateY(8px); opacity: 0.7; } }
  @keyframes crownFly { 0% { transform: translate(-50%, 0) scale(0.5); opacity: 1; } 100% { transform: translate(-50%, -45px) rotate(40deg) scale(1.3); opacity: 0; } }
`;
document.head.appendChild(style);

window.spawnParticles = function(sqEl, color, count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'fx-particle'; p.style.background = color;
    p.style.left = '50%'; p.style.top = '50%';
    const angle = (Math.PI * 2 * i) / count;
    const dist = 25 + Math.random() * 30;
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
    sqEl.appendChild(p); setTimeout(() => p.remove(), 800);
  }
};

window.triggerMoveFX = function(square, type) {
  document.querySelectorAll('.fx-badge').forEach(e => e.remove());
  const sqEl = document.querySelector(`.square-${square}`);
  if (!sqEl) return;
  sqEl.style.position = 'relative';
  const map = {
    brilliant: { text: '!!', cls: 'fx-brilliant', color: '#22d3ee', count: 18 },
    great:     { text: '!',  cls: 'fx-great',     color: '#34d399', count: 10 },
    blunder:   { text: '??', cls: 'fx-blunder',   color: '#f87171', count: 8 }
  };
  const cfg = map[type]; if (!cfg) return;
  const badge = document.createElement('div');
  badge.className = `fx-badge ${cfg.cls}`; badge.innerText = cfg.text;
  sqEl.appendChild(badge);
  spawnParticles(sqEl, cfg.color, cfg.count);
};

window.updateKingFX = function(kingSq, isCheck, isMate) {
  document.querySelectorAll('.king-fire, .king-defeat').forEach(e => e.classList.remove('king-fire', 'king-defeat'));
  if (!kingSq || (!isCheck && !isMate)) return;
  const sqEl = document.querySelector(`.square-${kingSq}`);
  if (!sqEl) return;
  sqEl.style.position = 'relative';
  if (isMate) {
    sqEl.classList.add('king-defeat');
    spawnParticles(sqEl, '#ef4444', 24);
    spawnParticles(sqEl, '#facc15', 16);
  } else if (isCheck) {
    sqEl.classList.add('king-fire');
    spawnParticles(sqEl, '#ff6b00', 12);
  }
};
