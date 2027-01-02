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
  { id: 'classic', name: '1. Классика', desc: 'Ортодоксальный регламент ФИДЕ', fen: 'start' },
  { id: '960', name: '2. Шахматы 960', desc: 'Случайная расстановка Фишера', fen: 'nqbrknbr/pppppppp/8/8/8/8/PPPPPPPP/NQBRKNBR w KQkq - 0 1' },
  { id: 'koth', name: '3. Царь горы', desc: 'Выход короля на центральные поля', fen: 'start' },
  { id: '3check', name: '4. Три шаха', desc: 'Победа за три объявленных шаха', fen: 'start' },
  { id: 'horde', name: '5. Орда', desc: '36 пешек белых против комплекта чёрных', fen: 'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1' },
  { id: 'atomic', name: '6. Атомные шахматы', desc: 'Взятие взрывает соседние фигуры', fen: 'start' },
  { id: 'racing', name: '7. Гонка королей', desc: 'Марш короля до восьмой горизонтали', fen: '8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1' },
  { id: 'armageddon', name: '8. Армагеддон', desc: '5 мин против 4 мин, ничья в пользу чёрных', fen: 'start' },
  { id: 'pawns', name: '9. Пешечный шторм', desc: 'Короли и сдвоенные цепи пешек', fen: '4k3/pppppppp/pppppppp/8/8/PPPPPPPP/PPPPPPPP/4K3 w - - 0 1' },
  { id: 'knights', name: '10. Конный десант', desc: 'Армия из семи коней у каждого', fen: 'nnnnknnn/pppppppp/8/8/8/8/PPPPPPPP/NNNNKNNN w - - 0 1' },
  { id: 'anti', name: '11. Антишахматы', desc: 'Отдайте все фигуры быстрее соперника', fen: 'start' },
  { id: 'local', name: '12. Очная партия', desc: 'Игра вдвоём на одном устройстве', fen: 'start' },
];

export interface BotProfile {
  id: string; name: string; elo: number; country: string; title: string; desc: string; premium: boolean;
}

export const LEGEND_BOTS: BotProfile[] = [
  { id: 'leg-1', name: 'Магнус Карлсен', elo: 2882, country: '🇳🇴', title: 'GM', desc: '16-й чемпион мира. Безупречный эндшпиль.', premium: true },
  { id: 'leg-2', name: 'Хикару Накамура', elo: 2875, country: '🇺🇸', title: 'GM', desc: 'Король блица и молниеносной тактики.', premium: true },
  { id: 'leg-3', name: 'Гарри Каспаров', elo: 2851, country: '🇷🇺', title: 'GM', desc: '13-й чемпион мира. Агрессивная динамика.', premium: true },
  { id: 'leg-4', name: 'Бобби Фишер', elo: 2785, country: '🇺🇸', title: 'GM', desc: '11-й чемпион мира. Кристальная ясность.', premium: true },
  { id: 'leg-5', name: 'Анатолий Карпов', elo: 2780, country: '🇷🇺', title: 'GM', desc: '12-й чемпион мира. Позиционное удушение.', premium: true },
  { id: 'leg-6', name: 'Юдит Полгар', elo: 2735, country: '🇭🇺', title: 'GM', desc: 'Сильнейшая шахматистка в истории.', premium: true },
  { id: 'leg-7', name: 'Хосе Рауль Капабланка', elo: 2725, country: '🇨🇺', title: 'GM', desc: '3-й чемпион мира. Шахматный автомат.', premium: true },
  { id: 'leg-8', name: 'Михаил Таль', elo: 2705, country: '🇱🇻', title: 'GM', desc: '8-й чемпион мира. Мастер жертв и атак.', premium: true },
  { id: 'leg-9', name: 'Александр Алехин', elo: 2690, country: '🇫🇷', title: 'GM', desc: '4-й чемпион мира. Комбинационный гений.', premium: true },
  { id: 'leg-10', name: 'Леви Розман', elo: 2420, country: '🇺🇸', title: 'IM', desc: 'Главный шахматный педагог современности.', premium: true },
];

const F_NAMES = ['Алексей', 'Дмитрий', 'Марк', 'София', 'Лукас', 'Анна', 'Карлос', 'Хироши', 'Амир', 'Елена', 'Виктор', 'Клара', 'Оливер', 'Миа', 'Артур', 'Давид', 'Нина', 'Томас', 'Ян', 'Лиза', 'Рафаэль', 'Кира', 'Свен', 'Иван', 'Майя'];
const L_NAMES = ['Волков', 'Шмидт', 'Смит', 'Гарсия', 'Танака', 'Новак', 'Ковальский', 'Мюллер', 'Росси', 'Дюбуа'];
const FLAGS = ['🇧🇾', '🇷🇺', '🇺🇸', '🇩🇪', '🇬🇧', '🇫🇷', '🇪🇸', '🇮🇳', '🇨🇳', '🇯🇵', '🇧🇷', '🇵🇱', '🇺🇦', '🇰🇿', '🇳🇴'];

export const STANDARD_BOTS: BotProfile[] = Array.from({ length: 250 }, (_, i) => {
  const elo = 150 + i * 10;
  const fIdx = i % 25;
  const lIdx = (Math.floor(i / 25) + fIdx * 3) % 10;
  return {
    id: `bot-${i + 1}`,
    name: `${F_NAMES[fIdx]} ${L_NAMES[lIdx]}`,
    elo,
    country: FLAGS[i % FLAGS.length],
    title: elo >= 2500 ? 'GM' : elo >= 2400 ? 'IM' : elo >= 2300 ? 'FM' : elo >= 2000 ? 'CM' : 'CLUB',
    desc: elo < 600 ? 'Начинающий уровень.' : elo < 1400 ? 'Любительский разряд.' : elo < 2100 ? 'Кандидат в мастера.' : 'Мастерский уровень.',
    premium: false
  };
});

export const ALL_BOTS = [...LEGEND_BOTS, ...STANDARD_BOTS];
