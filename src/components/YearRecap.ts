import React, { useEffect, useState } from 'react';

interface RecapProps {
  username: string;
  countryFlag: string;
  elo: number;
  wins: number;
  lessonsDone: number;
  tier: string;
  onClose: () => void;
}

export const YearRecap: React.FC<RecapProps> = ({
  username, countryFlag, elo, wins, lessonsDone, tier, onClose
}) => {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      bg: 'linear-gradient(135deg, #3e2723 0%, #1b110d 100%)',
      accent: '#d4af37',
      badge: 'FRIEDCHESS RECAP • 2027',
      title: `${countryFlag} ${username}`,
      bigStat: `${elo} ЭЛО`,
      sub: 'Твой текущий турнирный рейтинг. Ты входишь в топ-12% самых активных стратегов клуба!',
      achievement: '🏅 Достижение: «Гроссмейстерский характер»'
    },
    {
      bg: 'linear-gradient(135deg, #1e3a2f 0%, #0f1f19 100%)',
      accent: '#10b981',
      badge: 'БОЕВАЯ СТАТИСТИКА',
      title: 'Побед за сезон',
      bigStat: `${wins} ПОБЕД`,
      sub: 'Твой любимый дебют в этом году — Итальянская партия, а точность в эндшпиле выросла на 18%.',
      achievement: '⚔️ Достижение: «Мастер тактических ударов»'
    },
    {
      bg: 'linear-gradient(135deg, #2c1e16 0%, #140d09 100%)',
      accent: '#f59e0b',
      badge: 'ШАХМАТНАЯ АКАДЕМИЯ',
      title: 'Освоено уроков',
      bigStat: `${lessonsDone} / 20`,
      sub: 'Каждый решённый этюд приближает тебя к званию мастера ФИДЕ.',
      achievement: `👑 Статус аккаунта: ${tier.toUpperCase()}`
    }
  ];

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s < slides.length - 1 ? s + 1 : 0)), 4500);
    return () => clearInterval(t);
  }, []);

  const cur = slides[slide];

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div
        onClick={e => { e.stopPropagation(); setSlide(s => (s < slides.length - 1 ? s + 1 : 0)); }}
        style={{ width: '100%', maxWidth: 360, height: 480, borderRadius: 20, background: cur.bg, border: `2px solid ${cur.accent}`, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#fdf8f0', boxShadow: '0 20px 50px rgba(0,0,0,0.8)', transition: 'all 0.4s ease', cursor: 'pointer' }}
      >
        <div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
            {slides.map((_, i) => (
              <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= slide ? cur.accent : 'rgba(255,255,255,0.2)', transition: 'background 0.3s' }} />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1, color: cur.accent }}>{cur.badge}</span>
            <button onClick={e => { e.stopPropagation(); onClose(); }} style={{ background: 'rgba(0,0,0,0.4)', border: 'none', color: '#fff', borderRadius: 8, padding: '4px 9px', fontWeight: 700 }}>✕</button>
          </div>
        </div>

        <div style={{ textAlign: 'center', animation: 'fadeInUp 0.45s ease' }}>
          <div style={{ fontSize: 18, fontFamily: 'Georgia, serif', marginBottom: 8, opacity: 0.9 }}>{cur.title}</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: cur.accent, fontFamily: 'Georgia, serif', textShadow: '0 4px 20px rgba(0,0,0,0.5)', marginBottom: 14 }}>
            {cur.bigStat}
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.5, color: '#e7dec8', padding: '0 8px' }}>{cur.sub}</p>
        </div>

        <div>
          <div style={{ background: 'rgba(0,0,0,0.35)', border: `1px solid ${cur.accent}`, borderRadius: 12, padding: 12, textAlign: 'center', fontSize: 12, fontWeight: 700, color: cur.accent, marginBottom: 10 }}>
            {cur.achievement}
          </div>
          <div style={{ textAlign: 'center', fontSize: 11, opacity: 0.6 }}>Нажмите на карточку для следующего слайда ›</div>
        </div>
      </div>
    </div>
  );
};
