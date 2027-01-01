import { CoachModal } from './CoachModal';
import { Chess } from 'chess.js';
import { Chessground } from '@lichess-org/chessground';
import '@lichess-org/chessground/assets/chessground.base.css';
import '@lichess-org/chessground/assets/chessground.brown.css';
import '@lichess-org/chessground/assets/chessground.cburnett.css';
import { playChessSound, GAME_VARIANTS, TIME_CONTROLS, BOTS, COURSES_105 } from '../data/gameData';

interface ArenaProps {
  mode: string;
  timeCtrl: typeof TIME_CONTROLS[0];
  bot: typeof BOTS[0];
  courseIdx: number;
  userTier: string;
  onBack: () => void;
  onWin: (eloDelta: number) => void;
  onCourseDone: (idx: number) => void;
  devAction?: string;
}

export const BoardArena: React.FC<ArenaProps> = ({
  mode, timeCtrl, bot, courseIdx, userTier, onBack, onWin, onCourseDone, devAction
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const cgRef = useRef<any>(null);
  const gameRef = useRef<Chess>(new Chess());
  const [status, setStatus] = useState('Ваш ход');
  const [wSec, setWSec] = useState(timeCtrl.sec);
  const [bSec, setBSec] = useState(timeCtrl.sec);
  const [turnColor, setTurnColor] = useState<'w' | 'b'>('w');
  const const [showCoach, setShowCoach] = useState(false);
  const [coachLiveMsg, setCoachLiveMsg] = useState('');

  const getDests = (g: Chess) => {
    const dests = new Map();
    g.SQUARES.forEach(s => {
      const ms = g.moves({ square: s, verbose: true });
      if (ms.length) dests.set(s, ms.map(m => m.to));
    });
    return dests;
  };
  const syncBoard = (lastMove?: [string, string]) => {
    const g = gameRef.current;
    setTurnColor(g.turn());
    cgRef.current?.set({
      fen: g.fen(),
      turnColor: g.turn() === 'w' ? 'white' : 'black',
      check: g.inCheck(),
      lastMove,
      drawable: { shapes: [] },
      movable: {
        free: mode === 'editor',
        color: mode === 'local' || mode === 'editor' ? 'both' : 'white',
        dests: mode === 'editor' || g.isGameOver() ? new Map() : getDests(g)
      }
    });
  };

  const botMove = () => {
    const g = gameRef.current;
    if (g.isGameOver()) return;
    const ms = g.moves({ verbose: true });
    if (!ms.length) return;
    const pick = ms[Math.floor(Math.random() * ms.length)];
    g.move(pick);
    setBSec(s => s + timeCtrl.inc);
    syncBoard([pick.from, pick.to]);
    playChessSound(g.isCheckmate() ? 'mate' : g.inCheck() ? 'check' : pick.captured ? 'capture' : 'move');
    setStatus(g.isCheckmate() ? 'МАТ! Вы проиграли.' : 'Ваш ход');
  };

  const resetGame = () => {
    const g = gameRef.current;
    if (mode === 'course') {
      const c = COURSES_105[courseIdx];
      g.load(c.fen);
      setStatus(c.hint);
    } else {
      const v = GAME_VARIANTS.find(x => x.id === mode);
      if (v && v.fen !== 'start') g.load(v.fen); else g.reset();
      setStatus('Ваш ход');
    }
    setWSec(timeCtrl.sec);
    setBSec(timeCtrl.sec);
    syncBoard();
  };

  useEffect(() => {
    if (timeCtrl.id === 'inf' || mode === 'course' || mode === 'editor') return;
    const timer = setInterval(() => {
      if (gameRef.current.isGameOver()) return;
      if (turnColor === 'w') {
        setWSec(s => { if (s <= 1) { setStatus('Время вышло! Победили чёрные.'); return 0; } return s - 1; });
      } else {
        setBSec(s => { if (s <= 1) { setStatus('Время вышло! Победили белые.'); onWin(10); return 0; } return s - 1; });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [turnColor, timeCtrl, mode]);

  useEffect(() => {
    if (!boardRef.current) return;
    cgRef.current = Chessground(boardRef.current, {
      animation: { enabled: true, duration: 250 },
      movable: {
        free: false,
        color: 'white',
        events: {
          after: (orig: any, dest: any) => {
            if (mode === 'editor') return;
            const g = gameRef.current;
            const mv = g.move({ from: orig, to: dest, promotion: 'q' });
            if (!mv) return;
            setWSec(s => s + timeCtrl.inc);
            syncBoard([orig, dest]);

            if (mode === 'course') {
              const c = COURSES_105[courseIdx];
              if (c.sol === orig + dest) {
                playChessSound('mate'); setStatus('Урок пройден! 🎉'); onCourseDone(courseIdx);
              } else {
                setStatus('Неверно, попробуйте ещё раз!');
                setTimeout(() => { g.undo(); syncBoard(); }, 450);
              }
              return;
            }
            if (g.isCheckmate()) { playChessSound('mate'); setStatus('ПОБЕДА! МАТ!'); onWin(12); return; }
            playChessSound(g.inCheck() ? 'check' : mv.captured ? 'capture' : 'move');
            if (mode !== 'local') { setStatus('Бот думает...'); setTimeout(botMove, 320); }
          }
        }
      },
      premovable: { enabled: true }
    });
    resetGame();
    return () => cgRef.current?.destroy();
  }, [mode, courseIdx]);

  useEffect(() => {
    if (devAction === 'queen') {
      for (const sq of ['d4', 'e4', 'd5', 'e5', 'c4', 'f4']) {
        if (!gameRef.current.get(sq as any)) {
          gameRef.current.put({ type: 'q', color: 'w' }, sq as any);
          syncBoard(); playChessSound('mate'); break;
        }
      }
    } else if (devAction === 'wipe') {
      gameRef.current.SQUARES.forEach(s => {
        const p = gameRef.current.get(s);
        if (p && p.color === 'b' && p.type !== 'k') gameRef.current.remove(s);
      });
      syncBoard();
    }
  }, [devAction]);

  const showUltraHint = () => {
    const ms = gameRef.current.moves({ verbose: true });
    if (!ms.length) return;
    const best = ms.find(m => m.captured) || ms[0];
    cgRef.current?.set({ drawable: { shapes: [{ orig: best.from, dest: best.to, brush: 'purple' }] } });
    setStatus(`💡 Подсказка ULTRA: ${best.from} → ${best.to}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#162032', padding: '8px 12px', borderRadius: '10px' }}>
        <div><b>{mode === 'local' ? 'Игрок 2' : `${bot.name} (${bot.elo})`}</b><div style={{ fontSize: '11px', color: '#94a3b8' }}>{mode.toUpperCase()} • {timeCtrl.name}</div></div>
        <div style={{ background: turnColor === 'b' ? '#fff' : '#090d16', color: turnColor === 'b' ? '#000' : '#64748b', padding: '4px 10px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
          {timeCtrl.id === 'inf' ? '∞' : `${Math.floor(bSec / 60)}:${String(bSec % 60).padStart(2, '0')}`}
        </div>
      </div>

      <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.6)' }}>
        <div ref={boardRef} style={{ width: '100%', height: '100%' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#162032', padding: '8px 12px', borderRadius: '10px' }}>
        <div><b>{status}</b></div>
        <div style={{ background: turnColor === 'w' ? '#fff' : '#090d16', color: turnColor === 'w' ? '#000' : '#64748b', padding: '4px 10px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
          {timeCtrl.id === 'inf' ? '∞' : `${Math.floor(wSec / 60)}:${String(wSec % 60).padStart(2, '0')}`}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
        <button onClick={onBack} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 600 }}>‹ Режимы</button>
        <button onClick={() => setCoachTip(gameRef.current.inCheck() ? 'Защитите короля от шаха!' : 'Захватывайте центр и выводите коней/слонов.')} style={{ background: '#0284c7', color: '#fff', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 600 }}<button onClick={() => setShowCoach(true)} style={{ background: '#9a702c', color: '#fff', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 700 }}>🎓 Тренер</button>
        <button onClick={() => { gameRef.current.undo(); gameRef.current.undo(); syncBoard(); }} style={{ background: '#1e293b', color: '#fff', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 600 }}>Назад</button>
        <button onClick={resetGame} style={{ background: '#10b981', color: '#06281e', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 800 }}>Заново</button>
      </div>

      {(userTier === 'ultra' || userTier === 'dev') && (
        <button onClick={showUltraHint} style={{ background: '#8b5cf6', color: '#fff', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: 700 }}>
          💡 ULTRA: Нарисовать стрелку лучшего хода
        </button>
      )}
      {coachTip && <div style={{ background: '#1e293b', padding: '10px', borderRadius: '10px', fontSize: '12px', color: '#38bdf8' }}>🎓 {coachTip}</div>}
    </div>
  );
};
{showCoach && (
  <CoachModal
    pgnHistory={gameRef.current.history()}
    onPlayWithCoach={() => { resetGame(); setCoachLiveMsg('🎓 Тренер: Я играю чёрными. Сделайте первый ход, и я буду комментировать вашу стратегию!'); }}
    onClose={() => setShowCoach(false)}
  />
)}
{coachLiveMsg && <div style={{ background: '#2c1f18', border: '1px solid #c89d54', padding: 10, borderRadius: 10, fontSize: 12, color: '#e6c27a' }}>{coachLiveMsg}</div>}
