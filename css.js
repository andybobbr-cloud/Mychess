:root { --bg: #161512; --card: #262421; --sub: #1e1c19; --border: #383531; --accent: #81b64c; --light: #ebecd0; --dark: #779556; }
body.t-wood { --light: #f0d9b5; --dark: #b58863; --accent: #d97706; }
body.t-blue { --light: #dee3e6; --dark: #8ca2ad; --accent: #38bdf8; }
body.t-dark { --light: #36393f; --dark: #202225; --accent: #a855f7; }
* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
body { background: var(--bg); color: #e5e5e5; display: flex; flex-direction: column; align-items: center; min-height: 100vh; padding: 8px; }

.top { width: 100%; max-width: 450px; display: flex; justify-content: space-between; align-items: center; padding: 4px 2px 8px; }
.logo { font-size: 20px; font-weight: 900; letter-spacing: 0.4px; color: #fff; }
.logo span { color: var(--accent); }
.tabs { display: flex; gap: 3px; background: var(--card); padding: 3px; border-radius: 6px; }
.tabs button { background: transparent; border: none; color: #9e9b97; padding: 5px 9px; font-size: 12px; font-weight: 700; border-radius: 4px; cursor: pointer; }
.tabs button.active { background: #383531; color: #fff; }

.pbar { width: 100%; max-width: 450px; display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; background: var(--card); border-radius: 6px; margin: 3px 0; }
.p-left { display: flex; align-items: center; gap: 8px; }
.av { width: 28px; height: 28px; border-radius: 5px; background: #383531; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 900; color: var(--accent); }
.pname { font-size: 13px; font-weight: 700; }
.cap { font-size: 11px; color: #9e9b97; min-height: 14px; }
.clk { background: var(--sub); padding: 4px 10px; border-radius: 4px; font-family: monospace; font-size: 16px; font-weight: 700; color: #8c8984; }
.clk.on { background: #fff; color: #161512; }

.arena { display: flex; width: 100%; max-width: 450px; gap: 6px; align-items: stretch; margin: 2px 0; }
.eval { width: 14px; background: #262421; border-radius: 3px; overflow: hidden; display: flex; flex-direction: column-reverse; border: 1px solid var(--border); }
.eval-w { width: 100%; height: 50%; background: #e5e5e5; transition: height 0.35s ease; }
#bwrap { flex: 1; position: relative; border-radius: 4px; overflow: hidden; box-shadow: 0 8px 25px rgba(0,0,0,0.55); touch-action: none; }
#board { width: 100%; }
.white-1e1d7 { background-color: var(--light) !important; }
.black-3c85d { background-color: var(--dark) !important; }

.sq-last { background-color: rgba(255, 255, 51, 0.4) !important; }
.sq-dot::after { content: ''; position: absolute; width: 28%; height: 28%; background: rgba(0,0,0,0.22); border-radius: 50%; top: 36%; left: 36%; pointer-events: none; }
.sq-cap::after { content: ''; position: absolute; inset: 3px; border: 4px solid rgba(0,0,0,0.24); border-radius: 50%; pointer-events: none; }
.sq-chk { background: radial-gradient(circle, #ef4444 20%, #7f1d1d 90%) !important; }
.sq-mate { background: radial-gradient(circle, #dc2626 30%, #450a0a 95%) !important; }
.sq-mate img { transform: rotate(90deg) scale(0.88); filter: grayscale(0.6); transition: 0.5s ease; }

.mk { position: absolute; top: 2px; right: 2px; width: 19px; height: 19px; border-radius: 50%; font-size: 10px; font-weight: 900; color: #fff; display: flex; align-items: center; justify-content: center; z-index: 40; box-shadow: 0 2px 6px rgba(0,0,0,0.5); animation: pop 0.3s ease; }
.mk-br { background: #06b6d4; box-shadow: 0 0 10px #22d3ee; }
.mk-gr { background: #10b981; }
.mk-bl { background: #ef4444; }
@keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }

.board-shake { animation: bShake 0.28s cubic-bezier(.36,.07,.19,.97); }
@keyframes bShake { 0%,100% { transform: translate(0,0); } 25% { transform: translate(-4px, 3px); } 50% { transform: translate(4px, -3px); } 75% { transform: translate(-3px, -2px); } }
.fx-ring { position: absolute; inset: 10%; border-radius: 50%; border: 3px solid #38bdf8; pointer-events: none; z-index: 60; animation: ringOut 0.45s ease-out forwards; box-shadow: 0 0 15px #38bdf8; }
@keyframes ringOut { 0% { transform: scale(0.3); opacity: 1; } 100% { transform: scale(2.1); opacity: 0; } }
.fx-spark { position: absolute; width: 6px; height: 6px; border-radius: 50%; pointer-events: none; z-index: 65; animation: sparkFly 0.6s ease-out forwards; }
@keyframes sparkFly { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(0); opacity: 0; } }
.mate-beam { position: absolute; inset: 0; background: radial-gradient(circle, rgba(250,204,21,0.85) 10%, rgba(239,68,68,0.4) 60%, transparent 100%); pointer-events: none; z-index: 55; animation: beamFlash 0.9s ease-out; }
@keyframes beamFlash { 0% { opacity: 0; transform: scale(0.5); } 30% { opacity: 1; transform: scale(1.2); } 100% { opacity: 0.3; transform: scale(1); } }

.tape { width: 100%; max-width: 450px; background: var(--card); padding: 6px 8px; border-radius: 6px; margin-top: 4px; font-size: 12px; color: #b5b2ae; white-space: nowrap; overflow-x: auto; min-height: 28px; }
.bar { width: 100%; max-width: 450px; display: flex; gap: 5px; margin-top: 5px; }
.bar select, .bar button, .bar input { flex: 1; background: var(--card); color: #e5e5e5; border: 1px solid var(--border); padding: 7px 5px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer; min-width: 0; }
.bar button.go { background: var(--accent); color: #161512; border: none; }
.review-box { width: 100%; max-width: 450px; background: var(--card); border: 1px solid var(--border); border-radius: 6px; padding: 8px; margin-top: 5px; font-size: 12px; display: none; justify-content: space-around; text-align: center; }
.review-box b { display: block; font-size: 15px; color: var(--accent); }
if (game.game_over() || !p.startsWith(game.turn())) return false;
if (tab === 'p2p' && game.turn() !== myCol) return false;
showHints(s);
},
onDrop: (s, t) => {
clearHints();
const mv = game.move({ from: s, to: t, promotion: 'q' });
if (!mv) return 'snapback';
woodSound(game.in_check() ? 'check' : mv.captured ? 'cap' : 'move');
syncUI(mv);
if (tab === 'rush') {
if (FRIED_PUZZLES[pIdx % FRIED_PUZZLES.length].sol === s + t) {
markMove(t, 'mk-br', '!!'); rushScore++; pIdx++; renderBar();
setTimeout(resetAll, 450);
} else {
markMove(t, 'mk-bl', '??'); setTimeout(() => { game.undo(); board.position(game.fen()); syncUI(); }, 400);
}
return;
}
if (tab === 'lesson') {
if (FRIED_LESSONS[lIdx].sol === s + t) { markMove(t, 'mk-br', '!!'); say('Урок пройден!'); }
else { markMove(t, 'mk-bl', '??'); setTimeout(() => { game.undo(); board.position(game.fen()); syncUI(); }, 400); }
return;
}
if (tab === 'p2p' && conn) {
conn.send({ from: s, to: t, promotion: 'q' });
say(game.in_checkmate() ? 'Победа • Поставлен мат' : 'Ход соперника'); return;
}
stats.tot++;
if (game.in_checkmate()) { markMove(t, 'mk-br', '!!'); stats.gr++; say('Победа • Поставлен мат'); showReview(); return; }
if (mv.captured || game.in_check()) { markMove(t, 'mk-gr', '!'); stats.gr++; }
say('Stockfish думает...');
sf.postMessage('position fen ' + game.fen()); sf.postMessage('go depth ' + depth);
},
onSnapEnd: () => board.position(game.fen())
});
}
async function init() {
await load(FRIED_CDN.jq); await load(FRIED_CDN.cb); await load(FRIED_CDN.ch); await load(FRIED_CDN.pr);
const blob = new Blob([importScripts('${FRIED_CDN.sf}');], { type: 'application/javascript' });
sf = new Worker(URL.createObjectURL(blob));
sf.onmessage = e => {
if (typeof e.data !== 'string') return;
if (e.data.includes('score cp')) {
const cp = parseInt(e.data.split('score cp ')[1]);
document.getElementById('evFill').style.height = Math.max(5, Math.min(95, 50 - cp / 15)) + '%';
}
if (e.data.startsWith('bestmove') && tab === 'play') {
const m = e.data.split(' ')[1];
if (m && m !== '(none)') {
const mv = game.move({ from: m.slice(0,2), to: m.slice(2,4), promotion: m[4]||'q' });
board.position(game.fen()); woodSound(game.in_check() ? 'check' : mv.captured ? 'cap' : 'move'); syncUI(mv);
if (game.in_checkmate()) { say('Мат • Победа Stockfish'); showReview(); }
else say('Ваш ход');
}
}
};
game = new Chess(); renderBar(); resetAll();
}
init();
