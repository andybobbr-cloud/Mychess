const audioCtx = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

export function playChessSound(type: 'move' | 'capture' | 'check' | 'mate') {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type === 'mate' ? 'sawtooth' : type === 'check' ? 'square' : 'triangle';
  osc.frequency.setValueAtTime(type === 'mate' ? 140 : type === 'check' ? 520 : type === 'capture' ? 280 : 165, now);
  osc.frequency.exponentialRampToValueAtTime(type === 'mate' ? 440 : 55, now + (type === 'mate' ? 0.45 : 0.09));
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + (type === 'mate' ? 0.55 : 0.12));
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(now + (type === 'mate' ? 0.55 : 0.12));
}

export const TIME_CONTROLS = [
  { id: '0.25+0', name: '⚡ Пуля 15с', sec: 15, inc: 0 },
  { id: '1+0', name: '🚀 Пуля 1+0', sec: 60, inc: 0 },
  { id: '1+1', name: '🚀 Пуля 1+1', sec: 60, inc: 1 },
  { id: '2+1', name: '🚀 Пуля 2+1', sec: 120, inc: 1 },
  { id: '3+0', name: '🔥 Блиц 3+0', sec: 180, inc: 0 },
  { id: '3+2', name: '🔥 Блиц 3+2', sec: 180, inc: 2 },
  { id: '5+0', name: '🔥 Блиц 5+0', sec: 300, inc: 0 },
  { id: '5+3', name: '🔥 Блиц 5+3', sec: 300, inc: 3 },
  { id: '10+0', name: '⏱️ Рапид 10+0', sec: 600, inc: 0 },
  { id: '15+10', name: '⏱️ Рапид 15+10', sec: 900, inc: 10 },
  { id: '30+0', name: '🏛️ Классика 30+0', sec: 1800, inc: 0 },
  { id: 'inf', name: '♾️ Без часов', sec: 99999, inc: 0 },
];

export const GAME_VARIANTS = [
  { id: 'classic', name: '1. Классика', desc: 'Стандартные правила шахмат', fen: 'start' },
  { id: '960', name: '2. Шахматы 960', desc: 'Случайная расстановка Фишера', fen: 'nqbrknbr/pppppppp/8/8/8/8/PPPPPPPP/NQBRKNBR w KQkq - 0 1' },
  { id: 'koth', name: '3. Царь горы', desc: 'Доведи короля до центра (e4/d4/e5/d5)', fen: 'start' },
  { id: '3check', name: '4. Три шаха', desc: 'Победа за 3 объявленных шаха', fen: 'start' },
  { id: 'horde', name: '5. Орда (36 пешек)', desc: 'Армия пешек белых против фигур', fen: 'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1' },
  { id: 'atomic', name: '6. Атомные шахматы', desc: 'Взятие взрывает фигуры вокруг', fen: 'start' },
  { id: 'racing', name: '7. Гонка королей', desc: 'Доведи короля до 8-й горизонтали', fen: '8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1' },
  { id: 'armageddon', name: '8. Армагеддон', desc: '5 мин против 4 мин, ничья = чёрным', fen: 'start' },
  { id: 'pawns', name: '9. Пешечный шторм', desc: 'Короли и 16 пешек в два ряда', fen: '4k3/pppppppp/pppppppp/8/8/PPPPPPPP/PPPPPPPP/4K3 w - - 0 1' },
  { id: 'knights', name: '10. Конный десант', desc: 'Армия из 7 коней у каждого', fen: 'nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/NNNNKNNN w - - 0 1' },
  { id: 'anti', name: '11. Поддавки (Анти)', desc: 'Отдай все фигуры быстрее соперника', fen: 'start' },
  { id: 'local', name: '12. На двоих', desc: 'Классика за одним экраном', fen: 'start' },
];

export const BOTS = [
  { name: 'Тимми (Новичок)', elo: 250, desc: 'Часто зевает фигуры' },
  { name: 'Клара (Любитель)', elo: 650, desc: 'Любит ранние атаки' },
  { name: 'Виктор (Клубный)', elo: 1200, desc: 'Ищет тактические вилки' },
  { name: 'Елена (Мастер)', elo: 1800, desc: 'Сильная позиционная игра' },
  { name: 'Арес (Гроссмейстер)', elo: 2600, desc: 'Максимальная мощь' },
];

const LESSONS_BASE = [
  { cat: 'Дебюты', title: 'Штурм f7 (Детский мат)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Заберите пешку на f7 ферзём!' },
  { cat: 'Тактика', title: 'Коневая вилка', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Прыгните конём на c7!' },
  { cat: 'Эндшпиль', title: 'Линейный мат ладьёй', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Поднимите ладью на d8!' },
];

export const COURSES_105 = Array.from({ length: 105 }, (_, i) => {
  const b = LESSONS_BASE[i % LESSONS_BASE.length];
  return { id: i, cat: b.cat, title: `Урок #${i + 1}: ${b.title}`, fen: b.fen, sol: b.sol, hint: b.hint };
});
