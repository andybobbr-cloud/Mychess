import React, { useEffect, useRef, useState } from 'react';
import { Chess, SQUARES } from 'chess.js';
import { Chessground } from '@lichess-org/chessground';
import '@lichess-org/chessground/assets/chessground.base.css';
import '@lichess-org/chessground/assets/chessground.brown.css';
import '@lichess-org/chessground/assets/chessground.cburnett.css';
import { matchApi, UserProfile } from '../lib/supabase';
import { playChessSound } from '../data/clubData';

interface OnlineProps {
  user: UserProfile;
  countryFlag: string;
  timeCtrlName: string;
  sfxEnabled: boolean;
  onExit: () => void;
  onWin: (delta: number) => void;
}

export const OnlineArena: React.FC<OnlineProps> = ({
  user, countryFlag, timeCtrlName, sfxEnabled, onExit, onWin
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const cgRef = useRef<any>(null);
  const gameRef = useRef<Chess>(new Chess());
  const [room, setRoom] = useState<any>(null);
  const [myColor, setMyColor] = useState<'white' | 'black'>('white');
  const [statusTxt, setStatusTxt] = useState('Поиск живого соперника...');

  const getDests = (g: Chess) => {
    const dests = new Map();
    SQUARES.forEach(s => {
      const ms = g.moves({ square: s, verbose: true });
      if (ms.length) dests.set(s, ms.map(m => m.to));
    });
    return dests;
  };

  const syncOnlineBoard = (r: any, color: 'white' | 'black') => {
    const g = gameRef.current;
    if (r.fen && g.fen() !== r.fen) {
      g.load(r.fen);
      if (sfxEnabled) playChessSound(g.isCheckmate() ? 'mate' : g.inCheck() ? 'check' : 'move');
    }
    const isMyTurn = (g.turn() === 'w' && color === 'white') || (g.turn() === 'b' && color === 'black');
    const lm = r.last_move ? [r.last_move.slice(0, 2), r.last_move.slice(2, 4)] : undefined;

    cgRef.current?.set({
      fen: g.fen(),
      orientation: color,
      turnColor: g.turn() === 'w' ? 'white' : 'black',
      check: g.inCheck(),
      lastMove: lm,
      movable: {
        free: false,
        color,
        dests: r.status === 'playing' && isMyTurn && !g.isGameOver() ? getDests(g) : new Map()
      }
    });

    if (r.status === 'waiting') setStatusTxt('⏳ Ожидание подключения соперника...');
    else if (g.isCheckmate()) setStatusTxt(isMyTurn ? 'МАТ! Вы проиграли.' : 'ПОБЕДА! Вы поставили мат!');
    else if (g.isDraw()) setStatusTxt('НИЧЬЯ!');
    else setStatusTxt(isMyTurn ? '🟢 Ваш ход' : '⏳ Ход соперника...');
  };

  useEffect(() => {
    let active = true;
    matchApi.findOrCreateMatch(user, countryFlag, timeCtrlName).then(({ room: initial, myColor: c }) => {
      if (!active || !initial) return;
      setRoom(initial);
      setMyColor(c);
      syncOnlineBoard(initial, c);
    }).catch(() => setStatusTxt('Ошибка подключения к серверу матчей'));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!room?.id) return;
    const poll = setInterval(async () => {
      const fresh = await matchApi.getMatch(room.id);
      if (fresh) {
        setRoom(fresh);
        syncOnlineBoard(fresh, myColor);
      }
    }, 1200);
    return () => clearInterval(poll);
  }, [room?.id, myColor]);

  useEffect(() => {
    if (!boardRef.current) return;
    cgRef.current = Chessground(boardRef.current, {
      animation: { enabled: true, duration: 250 },
      orientation: myColor,
      movable: {
        free: false,
        color: myColor,
        events: {
          after: async (orig: any, dest: any) => {
            const g = gameRef.current;
            const mv = g.move({ from: orig, to: dest, promotion: 'q' });
            if (!mv || !room?.id) return;
            if (sfxEnabled) playChessSound(g.isCheckmate() ? 'mate' : g.inCheck() ? 'check' : mv.captured ? 'capture' : 'move');
            const isOver = g.isGameOver();
            if (g.isCheckmate()) onWin(15);
            await matchApi.pushMove(room.id, g.fen(), orig + dest, g.turn(), isOver ? 'finished' : 'playing', g.isCheckmate() ? user.username : undefined);
            syncOnlineBoard({ ...room, fen: g.fen(), last_move: orig + dest, status: isOver ? 'finished' : 'playing' }, myColor);
          }
        }
      }
    });
    return () => cgRef.current?.destroy();
  }, [room?.id, myColor]);

  const oppName = myColor === 'white' ? (room?.black_name || 'Поиск игрока...') : (room?.white_name || 'Соперник');
  const oppFlag = myColor === 'white' ? (room?.black_flag || '🌐') : (room?.white_flag || '🌐');
  const oppElo = myColor === 'white' ? (room?.black_elo || '---') : (room?.white_elo || '---');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#261a12', border: '1px solid #d4af37', padding: '10px 12px', borderRadius: 12 }}>
        <div><b>{oppFlag} {oppName}</b><div style={{ fontSize: 11, opacity: 0.75 }}>Рейтинг: {oppElo} Эло • Онлайн-матч</div></div>
        <span style={{ fontSize: 11, background: room?.status === 'playing' ? '#10b981' : '#d4af37', color: '#000', padding: '3px 8px', borderRadius: 6, fontWeight: 800 }}>
          {room?.status === 'playing' ? 'LIVE' : 'ПОИСК'}
        </span>
      </div>

      <div className="checkmate-board-3d" style={{ width: '100%', aspectRatio: '1/1' }}>
        <div ref={boardRef} style={{ width: '100%', height: '100%' }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#261a12', border: '1px solid rgba(212,175,55,0.28)', padding: '10px 12px', borderRadius: 10 }}>
        <b>{statusTxt}</b>
        <button onClick={onExit} style={{ background: '#991b1b', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: 8, fontWeight: 700 }}>Выйти</button>
      </div>
    </div>
  );
};
