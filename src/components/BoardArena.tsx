import React, { useEffect, useRef, useState } from 'react';
import { Chess, SQUARES } from 'chess.js';
import { Chessground } from '@lichess-org/chessground';
import '@lichess-org/chessground/assets/chessground.base.css';
import '@lichess-org/chessground/assets/chessground.brown.css';
import '@lichess-org/chessground/assets/chessground.cburnett.css';
import { playChessSound, GAME_VARIANTS, TIME_CONTROLS, UNIQUE_COURSES } from '../data/clubData';
import { CoachModal } from './CoachModal';

interface ArenaProps {
  mode: string;
  timeCtrl: typeof TIME_CONTROLS[0];
  bot: { name: string; elo: number; country?: string };
  courseIdx: number;
  userTier: string;
  sfxEnabled: boolean;
  onBack: () => void;
  onWin: (eloDelta: number) => void;
  onCourseDone: (idx: number) => void;
  devAction?: string;
}

export const BoardArena: React.FC<ArenaProps> = ({
  mode, timeCtrl, bot, courseIdx, userTier, sfxEnabled, onBack, onWin, onCourseDone, devAction
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const cgRef = useRef<any>(null);
  const gameRef = useRef<Chess>(new Chess());
  const [status, setStatus] = useState('Ваш ход');
  const [wSec, setWSec] = useState(timeCtrl.sec);
  const [bSec, setBSec] = useState(timeCtrl.sec);
  const [turnColor, setTurnColor] = useState<'w' | 'b'>('w');
  const [showCoach, setShowCoach] = useState(false);
  const [coachLiveMsg, setCoachLiveMsg] = useState('');
  const [botBubble, setBotBubble] = useState('Удачи в партии!');
  const [evalPct, setEvalPct] = useState(50);

  const sfx = (t: 'move' | 'capture' | 'check' | 'mate') => {
    if (sfxEnabled) playChessSound(t);
  };

  const getDests = (g: Chess) => {
    const getDests = (g: Chess) => {
    const dests = new Map();
    SQUARES.forEach(s => {
      const ms = g.moves({ square: s, verbose: true });
      if (ms.length) dests.set(s, ms.map(m => m.to));
    });
    return dests;
  };

  const updateEvalAndMood = (g: Chess, playerMoved: boolean, wasCap: boolean) => {
    const vals: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    let score = 0;
    g.board().forEach(r => r.forEach(sq => { if (sq) score += sq.color === 'w' ? vals[sq.type] : -vals[sq.type]; }));
    setEvalPct(Math.min(92, Math.max(8, 50 + score * 4)));
    if (playerMoved) {
      if (g.inCheck()) setBotBubble('😱 Неожиданный шах!');
      else if (wasCap) setBotBubble('😠 Хитрый размен...');
      else if (score >= 4) setBotBubble('😰 Ты сильно давишь!');
      else setBotBubble('🤔 Интересный план.');
    }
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

  const checkDrawReason = (g: Chess) => {
    if (mode === 'armageddon') return 'АРМАГЕДДОН: Ничья в пользу чёрных!';
    if (g.isStalemate()) return 'НИЧЬЯ! Пат.';
    if (g.isInsufficientMaterial()) return 'НИЧЬЯ! Недостаточность материала.';
    if (g.isThreefoldRepetition()) return 'НИЧЬЯ! Троекратное повторение.';
    return 'НИЧЬЯ! Правило 50 ходов.';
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
    updateEvalAndMood(g, false, !!pick.captured);
    sfx(g.isCheckmate() ? 'mate' : g.inCheck() ? 'check' : pick.captured ? 'capture' : 'move');
    if (g.isCheckmate()) setStatus('МАТ! Победа соперника.');
    else if (g.isDraw()) setStatus(checkDrawReason(g));
    else setStatus('Ваш ход');
  };

  const resetGame = () => {
    const g = gameRef.current;
    if (mode === 'course') {
      const c = UNIQUE_COURSES[courseIdx] || UNIQUE_COURSES[0];
      g.load(c.fen);
      setStatus(c.hint);
    } else {
      const v = GAME_VARIANTS.find(x => x.id === mode);
      if (v && v.fen !== 'start') g.load(v.fen); else g.reset();
      setStatus('Ваш ход');
    }
    setWSec(mode === 'armageddon' ? 300 : timeCtrl.sec);
    setBSec(mode === 'armageddon' ? 240 : timeCtrl.sec);
    setEvalPct(50);
    setBotBubble('Удачи в партии!');
    syncBoard();
  };

  useEffect(() => {
    if (timeCtrl.id === 'inf' || mode === 'course' || mode === 'editor') return;
    const timer = setInterval(() => {
      if (gameRef.current.isGameOver()) return;
      if (turnColor === 'w') {
        setWSec(s => { if (s <= 1) { setStatus('Время истекло! Победили чёрные.'); return 0; } return s - 1; });
      } else {
        setBSec(s => { if (s <= 1) { setStatus('Время истекло! Победили белые.'); onWin(10); return 0; } return s - 1; });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [turnColor, timeCtrl, mode]);

  useEffect(() => {
    if (devAction === 'queen') {
      for (const sq of ['d4', 'e4', 'd5', 'e5', 'c4', 'f4']) {
        if (!gameRef.current.get(sq as any)) {
          gameRef.current.put({ type: 'q', color: 'w' }, sq as any);
          syncBoard(); sfx('mate'); break;
        }
      }
    } else if (devAction === 'wipe') {
      SQUARES.forEach(s => {
        const p = gameRef.current.get(s);
        if (p && p.color === 'b' && p.type !== 'k') gameRef.current.remove(s);
      });
      syncBoard();
    }
  }, [devAction]);
  }
          after: (orig: any, dest: any) => {
            if (mode === 'editor') return;
            const g = gameRef.current;
            const mv = g.move({ from: orig, to: dest, promotion: 'q' });
            if (!mv) return;
            setWSec(s => s + timeCtrl.inc);
            syncBoard([orig, dest]);
            updateEvalAndMood(g, true, !!mv.captured);

            if (mode === 'course') {
              const c = UNIQUE_COURSES[courseIdx] || UNIQUE_COURSES[0];
              if (c.sol === orig + dest) {
                sfx('mate'); setStatus('Урок пройден! 🎉'); onCourseDone(courseIdx);
              } else {
                setStatus('Неверно, попробуйте ещё раз!');
                setTimeout(() => { g.undo(); syncBoard(); }, 450);
              }
              return;
            }
            if (g.isCheckmate()) { sfx('mate'); setStatus('ПОБЕДА! МАТ!'); onWin(12); return; }
            if (g.isDraw()) { sfx('check'); setStatus(checkDrawReason(g)); return; }
            sfx(g.inCheck() ? 'check' : mv.captured ? 'capture' : 'move');
            if (mode !== 'local') { setStatus('Расчёт варианта...'); setTimeout(botMove, 320); }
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
          syncBoard(); sfx('mate'); break;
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
    setStatus(`💡 Радар ULTRA: ${best.from} → ${best.to}`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#261a12', border: '1px solid #8c6239', padding: '10px 12px', borderRadius: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: '#3b281c', border: '2px solid #d4af37', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
            {mode === 'local' ? '👤' : (bot.country || '♟️')}
          </div>
          <div>
            <b style={{ fontSize: 14 }}>{mode === 'local' ? 'Очный соперник' : `${bot.name} (${bot.elo})`}</b>
            <div style={{ fontSize: 11, color: '#e6c27a', background: '#1a120b', padding: '2px 8px', borderRadius: 8, marginTop: 3 }}>
              💬 {botBubble}
            </div>
          </div>
        </div>
        <div style={{ background: turnColor === 'b' ? '#d4af37' : '#1a120b', color: turnColor === 'b' ? '#1a120b' : '#8c7a6b', padding: '6px 10px', borderRadius: '8px', fontFamily: 'monospace', fontWeight: 900, fontSize: 15 }}>
          {timeCtrl.id === 'inf' ? '∞' : `${Math.floor(bSec / 60)}:${String(bSec % 60).padStart(2, '0')}`}
        </div>
      </div>

      <div className="eval-bar-wrap">
        <div className="eval-bar-fill" style={{ width: `${evalPct}%` }} />
      </div>

      <div className="checkmate-board-3d" style={{ width: '100%', aspectRatio: '1/1' }}>
        <div ref={boardRef} style={{ width: '100%', height: '100%' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#261a12', border: '1px solid rgba(212,175,55,0.28)', padding: '8px 12px', borderRadius: '10px' }}>
        <div><b>{status}</b></div>
        <div style={{ background: turnColor === 'w' ? '#d4af37' : '#1a120b', color: turnColor === 'w' ? '#1a120b' : '#8c7a6b', padding: '4px 10px', borderRadius: '6px', fontFamily: 'monospace', fontWeight: 800 }}>
          {timeCtrl.id === 'inf' ? '∞' : `${Math.floor(wSec / 60)}:${String(wSec % 60).padStart(2, '0')}`}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
        <button onClick={onBack} style={{ background: '#3b281c', color: '#f5efe6', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 600 }}>‹ Режимы</button>
        <button onClick={() => setShowCoach(true)} style={{ background: '#9a702c', color: '#fff', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 700 }}>🎓 Тренер</button>
        <button onClick={() => { gameRef.current.undo(); gameRef.current.undo(); syncBoard(); }} style={{ background: '#3b281c', color: '#f5efe6', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 600 }}>Отмена</button>
        <button onClick={resetGame} style={{ background: '#d4af37', color: '#1a120b', border: 'none', padding: '9px', borderRadius: '9px', fontWeight: 800 }}>Заново</button>
      </div>

      {(userTier === 'ultra' || userTier === 'dev') && (
        <button onClick={showUltraHint} style={{ background: '#7c3aed', color: '#fff', border: 'none', padding: '10px', borderRadius: '10px', fontWeight: 700 }}>
          💡 ULTRA: Нарисовать стрелку лучшего хода
        </button>
      )}
      {coachLiveMsg && <div style={{ background: '#2c1f18', border: '1px solid #d4af37', padding: 10, borderRadius: 10, fontSize: 12, color: '#e6c27a' }}>{coachLiveMsg}</div>}
      {showCoach && (
        <CoachModal
          pgnHistory={gameRef.current.history()}
          onPlayWithCoach={() => { resetGame(); setCoachLiveMsg('🎓 Тренер: Я играю чёрными. Сделайте первый ход!'); }}
          onClose={() => setShowCoach(false)}
        />
      )}
    </div>
  );
};
