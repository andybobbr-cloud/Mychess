window.USED_CODES = JSON.parse(localStorage.getItem('fc_used_codes') || '[]');
window.VALID_CODES = JSON.parse(localStorage.getItem('fc_valid_codes') || '{"FRIED2027":"pro","ULTRA2027":"ultra"}');

window.applyTierStyles = () => {
  const tier = USER.dev ? 'DEV' : USER.ultra ? 'ULTRA' : USER.pro ? 'PRO' : 'FREE';
  document.body.classList.toggle('is-pro', !!USER.pro || !!USER.ultra || !!USER.dev);
  document.body.classList.toggle('is-ultra', !!USER.ultra || !!USER.dev);
  document.body.classList.toggle('is-dev', !!USER.dev);
  const badge = document.getElementById('topBadge');
  if (badge) { badge.innerText = tier; badge.style.display = tier === 'FREE' ? 'none' : 'inline-block'; }
  const devBtn = document.getElementById('devBtn');
  if (devBtn) devBtn.style.display = USER.dev ? 'inline-block' : 'none';
  const hintBtn = document.getElementById('ultraHintBtn');
  if (hintBtn) hintBtn.style.display = (USER.ultra || USER.dev) ? 'inline-block' : 'none';
};

window.redeemCode = () => {
  const raw = document.getElementById('pCode').value.trim().toUpperCase();
  if (!raw) return;
  if (raw === 'CREATOR_GOD_MODE') {
    USER.dev = true; USER.ultra = true; USER.pro = true;
    saveUser(); applyTierStyles(); closeM(); if (window.renderProf) renderProf();
    alert('Режим РАЗРАБОТЧИКА активирован! Пульт вершителя судеб открыт.');
    return;
  }
  if (USED_CODES.includes(raw)) { alert('Этот промокод уже был использован!'); return; }
  const grant = VALID_CODES[raw];
  if (grant === 'pro') {
    USER.pro = true; USED_CODES.push(raw);
    localStorage.setItem('fc_used_codes', JSON.stringify(USED_CODES));
    saveUser(); applyTierStyles(); closeM(); if (window.renderProf) renderProf();
    alert('Тариф PRO активирован! Код погашен.');
  } else if (grant === 'ultra') {
    USER.ultra = true; USER.pro = true; USER.elo += 200; USED_CODES.push(raw);
    localStorage.setItem('fc_used_codes', JSON.stringify(USED_CODES));
    saveUser(); applyTierStyles(); closeM(); if (window.renderProf) renderProf();
    alert('Тариф ULTRA активирован! +200 Эло и подарки начислены!');
  } else {
    alert('Недействительный или устаревший промокод.');
  }
};

window.genNewCode = type => {
  const rnd = Math.floor(1000 + Math.random() * 9000);
  const code = `FC-${type.toUpperCase()}-${rnd}`;
  VALID_CODES[code] = type;
  localStorage.setItem('fc_valid_codes', JSON.stringify(VALID_CODES));
  document.getElementById('genOut').innerText = `Новый одноразовый код: ${code}`;
};

window.devSetElo = () => {
  const val = parseInt(document.getElementById('devEloIn').value);
  if (!isNaN(val)) { USER.elo = val; saveUser(); if (window.renderProf) renderProf(); alert(`Ваш рейтинг изменён на ${val} Эло`); }
};

window.devBanPlayer = () => {
  const target = document.getElementById('devBanIn').value.trim();
  if (!target) return;
  alert(`Игрок "${target}" получил ПЕРМАНЕНТНЫЙ БАН за нарушение правил FriedChess!`);
  document.getElementById('devBanIn').value = '';
};

window.devSpawnQueen = () => {
  if (!window.game || !window.board) { alert('Сначала начните партию!'); return; }
  const sqs = 'd2,e2,c2,f2,d7,e7'.split(',');
  for (let s of sqs) { if (!game.get(s)) { game.put({ type: 'q', color: game.turn() }, s); board.position(game.fen()); alert(`Ферзь призван на ${s}!`); return; } }
};

window.ultraHint = () => {
  if (!window.sf || !window.game) return;
  document.getElementById('status').innerText = 'ULTRA-анализ лучшего хода...';
  sf.postMessage('position fen ' + game.fen());
  sf.postMessage('go depth 12');
};
