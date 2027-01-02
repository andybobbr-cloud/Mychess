export interface BotProfile {
  id: string;
  name: string;
  elo: number;
  country: string;
  title: string;
  desc: string;
  premium: boolean;
  blunder: number;
  depth: number;
}

export const LEGEND_BOTS: BotProfile[] = [
  { id: 'leg-1', name: 'Магнус Карлсен', elo: 2882, country: '🇳🇴', title: 'GM', desc: '16-й чемпион мира. Безупречная эндшпильная техника.', premium: true, blunder: 0, depth: 18 },
  { id: 'leg-2', name: 'Хикару Накамура', elo: 2875, country: '🇺🇸', title: 'GM', desc: 'Король блица и пули. Молниеносная тактика.', premium: true, blunder: 0, depth: 17 },
  { id: 'leg-3', name: 'Гарри Каспаров', elo: 2851, country: '🇷🇺', title: 'GM', desc: '13-й чемпион мира. Агрессивная динамика.', premium: true, blunder: 0, depth: 17 },
  { id: 'leg-4', name: 'Бобби Фишер', elo: 2785, country: '🇺🇸', title: 'GM', desc: '11-й чемпион мира. Кристальная ясность.', premium: true, blunder: 0, depth: 16 },
  { id: 'leg-5', name: 'Анатолий Карпов', elo: 2780, country: '🇷🇺', title: 'GM', desc: '12-й чемпион мира. Позиционное удушение.', premium: true, blunder: 0, depth: 16 },
  { id: 'leg-6', name: 'Юдит Полгар', elo: 2735, country: '🇭🇺', title: 'GM', desc: 'Сильнейшая шахматистка в истории.', premium: true, blunder: 0.01, depth: 15 },
  { id: 'leg-7', name: 'Хосе Рауль Капабланка', elo: 2725, country: '🇨🇺', title: 'GM', desc: '3-й чемпион мира. Шахматный автомат.', premium: true, blunder: 0.01, depth: 15 },
  { id: 'leg-8', name: 'Михаил Таль', elo: 2705, country: '🇱🇻', title: 'GM', desc: '8-й чемпион мира. Мастер жертв и атак.', premium: true, blunder: 0.02, depth: 15 },
  { id: 'leg-9', name: 'Александр Алехин', elo: 2690, country: '🇫🇷', title: 'GM', desc: '4-й чемпион мира. Комбинационный гений.', premium: true, blunder: 0.02, depth: 15 },
  { id: 'leg-10', name: 'Леви Розман (Gotham)', elo: 2420, country: '🇺🇸', title: 'IM', desc: 'Главный шахматный педагог.', premium: true, blunder: 0.04, depth: 12 },
];

const FIRST_NAMES = ['Алексей', 'Дмитрий', 'Марк', 'София', 'Лукас', 'Анна', 'Карлос', 'Хироши', 'Амир', 'Елена', 'Виктор', 'Клара', 'Оливер', 'Миа', 'Артур', 'Давид', 'Нина', 'Томас', 'Ян', 'Лиза', 'Рафаэль', 'Кира', 'Свен', 'Иван', 'Майя'];
const LAST_NAMES = ['Волков', 'Шмидт', 'Смит', 'Гарсия', 'Танака', 'Новак', 'Ковальский', 'Мюллер', 'Росси', 'Дюбуа'];
const FLAGS = ['🇧🇾', '🇷🇺', '🇺🇸', '🇩🇪', '🇬🇧', '🇫🇷', '🇪🇸', '🇮🇳', '🇨🇳', '🇯🇵', '🇧🇷', '🇵🇱', '🇺🇦', '🇰🇿', '🇳🇴'];

export const STANDARD_BOTS: BotProfile[] = Array.from({ length: 250 }, (_, i) => {
  const elo = 150 + i * 10;
  const name = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length]} #${i + 1}`;
  const title = elo >= 2500 ? 'GM' : elo >= 2400 ? 'IM' : elo >= 2300 ? 'FM' : elo >= 2000 ? 'CM' : 'CLUB';
  return {
    id: `bot-${i + 1}`,
    name,
    elo,
    country: FLAGS[i % FLAGS.length],
    title,
    desc: elo < 600 ? 'Начинающий уровень.' : elo < 1400 ? 'Любительский разряд.' : elo < 2100 ? 'Кандидат в мастера.' : 'Мастерский уровень.',
    premium: false,
    blunder: Math.max(0.02, 0.85 - i * 0.0033),
    depth: Math.min(14, Math.max(1, Math.floor(elo / 200)))
  };
});

export const ALL_BOTS = [...LEGEND_BOTS, ...STANDARD_BOTS];
