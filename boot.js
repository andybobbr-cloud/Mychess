window.selectBot = i => { window.curBot = BOTS.at(i); closeModals(); startMode('classic'); };
window.startCustomBot = () => {
  const e = Math.max(100, Math.min(3000, parseInt(document.getElementById('customElo').value) || 250));
  window.curBot = { name: `Бот (${e})`, elo: e, style: 'Настраиваемый', blunder: e <= 400 ? 0.78 : e <= 900 ? 0.4 : 0.1, depth: e <= 900 ? 1 : 6 };
  closeModals(); startMode('classic');
};
window.startOpening = i => {
  const op = OPENINGS.at(i); window.customFen = op.fen; closeModals(); startMode('opening');
  document.getElementById('wAdv').innerText = `${op.eco}: ${op.name}`; document.getElementById('status').innerText = op.desc;
};
window.openEditor = () => {
  if (!USER.pro) { openModal('proModal'); return; }
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('editorScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  if (!window.edCg && window.Chessground) window.edCg = Chessground(document.getElementById('edBoard'), { fen: 'start', movable: { free: true, color: 'both' } });
};
window.startMode = mode => {
  window.curMode = mode;
  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('editorScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'flex';
  document.getElementById('homeBtn').style.display = 'inline-block';
  const b = window.curBot || BOTS.at(0);
  document.getElementById('oppName').innerText = mode === 'local' ? 'Игрок 2' : `${b.name} (${b.elo})`;
  if (window.restartMode) window.restartMode();
};
