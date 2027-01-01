import React, { useState } from 'react';
import { Chess } from 'chess.js';

interface CoachProps {
  pgnHistory: string[];
  onPlayWithCoach: () => void;
  onClose: () => void;
}

export const CoachModal: React.FC<CoachProps> = ({ pgnHistory, onPlayWithCoach, onClose }) => {
  const [step, setStep] = useState(pgnHistory.length);

  // Анализ каждого хода по эвристике (шахи, взятия, контроль центра, рокировка)
  const analyzeMove = (san: string, idx: number) => {
    if (san.includes('#')) return { badge: '🏆 МАТ', color: '#10b981', text: 'Блестящее завершение партии! Король соперника не имеет полей для отступления.' };
    if (san.includes('+')) return { badge: '‼️ Блестящий ход', color: '#38bdf8', text: 'Активный шах! Вы захватываете инициативу и заставляете соперника защищаться.' };
    if (san.includes('x')) return { badge: '⭐ Отличный ход', color: '#22c55e', text: 'Выгодное взятие! Вы усиливаете давление на позицию противника.' };
    if (san === 'O-O' || san === 'O-O-O') return { badge: '🛡️ Рокировка', color: '#eab308', text: 'Грамотная профилактика: король убран в безопасность, а ладья входит в игру.' };
    if (idx < 6 && (san.includes('e4') || san.includes('d4') || san.includes('e5') || san.includes('d5') || san.startsWith('N') || san.startsWith('B'))) {
      return { badge: '📖 Книжный ход', color: '#a855f7', text: 'Классическое дебютное развитие: борьба за центр и вывод лёгких фигур.' };
    }
    if (idx > 8 && san.startsWith('K')) {
      return { badge: '?? Зевок / Ошибка', color: '#ef4444', text: 'Ранний выход короля в миттельшпиле создаёт лишние уязвимости. Лучше было развить фигуры.' };
    }
    return { badge: '✓ Хороший ход', color: '#94a3b8', text: 'Спокойный позиционный ход, поддерживающий равновесие.' };
  };

  const accuracy = pgnHistory.length === 0 ? 100 : Math.min(99, Math.max(64, 94 - Math.floor(pgnHistory.filter((m, i) => i > 8 && m.startsWith('K')).length * 11)));
  const currentSan = step > 0 ? pgnHistory[step - 1] : null;
  const review = currentSan ? analyzeMove(currentSan, step - 1) : null;

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#241914', border: '2px solid #c89d54', borderRadius: 18, width: '100%', maxWidth: 380, padding: 18, color: '#f5efe6', fontFamily: 'Georgia, serif', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <b style={{ fontSize: 17, color: '#e6c27a' }}>🎓 Гроссмейстер-Наставник</b>
          <button onClick={onClose} style={{ background: '#3a2820', color: '#f5efe6', border: 'none', borderRadius: 8, padding: '4px 10px', fontWeight: 700 }}>✕</button>
        </div>

        <button onClick={() => { onPlayWithCoach(); onClose(); }} style={{ background: 'linear-gradient(135deg, #c89d54, #9a702c)', color: '#1a110b', border: 'none', padding: 12, borderRadius: 12, fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>
          ♟️ Сыграть учебную партию с Тренером
        </button>

        <div style={{ background: '#19110d', border: '1px solid rgba(200,157,84,0.3)', borderRadius: 12, padding: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12 }}>
            <span>Разбор текущей партии ({pgnHistory.length} ход.)</span>
            <b style={{ color: '#10b981' }}>Точность: {accuracy}%</b>
          </div>

          {pgnHistory.length === 0 ? (
            <p style={{ fontSize: 12, color: '#bfa88f', lineHeight: 1.5 }}>Сделайте хотя бы один ход на доске или сыграйте партию, чтобы я разобрал каждый ваш манёвр и показал ошибки.</p>
          ) : (
            <>
              <div style={{ background: '#2c1f18', padding: 10, borderRadius: 10, marginBottom: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: review?.color, marginBottom: 4 }}>
                  Ход #{step}: {currentSan} — {review?.badge}
                </div>
                <div style={{ fontSize: 12, lineHeight: 1.45, color: '#e8dcc8' }}>{review?.text}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                <button onClick={() => setStep(1)} style={{ background: '#3a2820', color: '#fff', border: 'none', padding: 7, borderRadius: 8 }}>⏮</button>
                <button onClick={() => setStep(s => Math.max(1, s - 1))} style={{ background: '#3a2820', color: '#fff', border: 'none', padding: 7, borderRadius: 8 }}>◀ Пред.</button>
                <button onClick={() => setStep(s => Math.min(pgnHistory.length, s + 1))} style={{ background: '#3a2820', color: '#fff', border: 'none', padding: 7, borderRadius: 8 }}>След. ▶</button>
                <button onClick={() => setStep(pgnHistory.length)} style={{ background: '#3a2820', color: '#fff', border: 'none', padding: 7, borderRadius: 8 }}>⏭</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
