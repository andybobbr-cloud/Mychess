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
export const UNIQUE_COURSES = [
  { id: 1, cat: 'Дебюты', title: '1. Детский мат: атака пункта f7', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Удар ферзём на незащищённую пешку f7' },
  { id: 2, cat: 'Дебюты', title: '2. Итальянская партия: развитие слона', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1c4', hint: 'Выведите белопольного слона на c4' },
  { id: 3, cat: 'Дебюты', title: '3. Испанская партия (Руй Лопес)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1b5', hint: 'Свяжите коня c6 слоном на b5' },
  { id: 4, cat: 'Гамбиты', title: '4. Королевский гамбит', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: 'f2f4', hint: 'Предложите жертву пешки f4 за центр' },
  { id: 5, cat: 'Гамбиты', title: '5. Ферзевый гамбит', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', sol: 'c2c4', hint: 'Подрыв центра ходом пешки c4' },
  { id: 6, cat: 'Гамбиты', title: '6. Гамбит Эванса', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4', sol: 'b2b4', hint: 'Жертва фланговой пешки b4 для темпа' },
  { id: 7, cat: 'Тактика', title: '7. Королевская коневая вилка', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Шах конём с поля c7' },
  { id: 8, cat: 'Тактика', title: '8. Спёртый мат Филлидора', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Мат конём на f7 запертому королю' },
  { id: 9, cat: 'Тактика', title: '9. Мат по 8-й горизонтали', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Вторжение ладьи на последнюю линию' },
  { id: 10, cat: 'Тактика', title: '10. Двойной удар ферзём', fen: 'r3k3/8/8/8/8/8/4Q3/4K3 w - - 0 1', sol: 'e2b5', hint: 'Шах королю и нападение на ладью a8' },
  { id: 11, cat: 'Тактика', title: '11. Связка по диагонали', fen: '3qk3/8/8/8/8/2B5/8/4K3 w - - 0 1', sol: 'c3f6', hint: 'Свяжите ферзя с королём слоном' },
  { id: 12, cat: 'Мат в 1 ход', title: '12. Арабский мат ладьёй и конём', fen: '7k/6p1/5N2/8/8/8/8/R5K1 w - - 0 1', sol: 'a1a8', hint: 'Ладья ставит мат под защитой коня' },
  { id: 13, cat: 'Мат в 1 ход', title: '13. Мат Эполеты', fen: '3rkr2/8/8/8/8/8/4Q3/4K3 w - - 0 1', sol: 'e2e6', hint: 'Собственные ладьи мешают королю уйти' },
  { id: 14, cat: 'Мат в 1 ход', title: '14. Батарея ферзя и слона', fen: '6k1/5p1p/6p1/8/8/2B5/5Q2/6K1 w - - 0 1', sol: 'f2f6', hint: 'Займите ключевое поле f6 ферзём' },
  { id: 15, cat: 'Эндшпиль', title: '15. Превращение пешки в ферзя', fen: '8/1P6/8/8/8/8/k7/4K3 w - - 0 1', sol: 'b7b8', hint: 'Проведите пешку на поле превращения' }
];

const ISO_196 = [
  'BY','RU','KZ','UA','US','DE','NO','IN','CN','GB','FR','ES','IT','PL','TR','BR','AR','CA','AU','JP',
  'KR','UZ','KG','TJ','TM','AM','AZ','GE','MD','LV','LT','EE','FI','SE','DK','IS','NL','BE','LU','CH',
  'AT','CZ','SK','HU','RO','BG','RS','HR','SI','BA','ME','MK','AL','GR','CY','MT','PT','IE','MC','SM',
  'VA','AD','LI','MX','CU','DO','HT','JM','BS','BB','TT','BZ','GT','HN','SV','NI','CR','PA','CO','VE',
  'GY','SR','EC','PE','BO','CL','PY','UY','EG','LY','TN','DZ','MA','MR','ML','NE','TD','SD','SS','ER',
  'ET','DJ','SO','KE','UG','TZ','RW','BI','CD','CG','GA','GQ','CM','CF','NG','BJ','TG','GH','CI','LR',
  'SL','GN','GW','GM','SN','CV','ST','AO','ZM','MW','MZ','ZW','BW','NA','ZA','LS','SZ','MG','MU','SC',
  'KM','IL','PS','JO','LB','SY','IQ','IR','SA','YE','OM','AE','QA','BH','KW','AF','PK','NP','BT','BD',
  'LK','MV','MM','TH','LA','VN','KH','MY','SG','ID','BN','TL','PH','MN','KP','PG','SB','VU','FJ','TO',
  'WS','KI','TV','NR','PW','FM','MH'
];

const codeToFlag = (c: string) => c.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
const codeToFlag = (c: string) => c.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
let regNames: any = null;
try {
  if (typeof Intl !== 'undefined' && (Intl as any).DisplayNames) {
    regNames = new (Intl as any).DisplayNames(['ru'], { type: 'region' });
  }
} catch {}

export const COUNTRIES = [
  ...ISO_196.map(code => {
    let name = code;
    try { if (regNames) name = regNames.of(code) || code; } catch {}
    return { code, flag: codeToFlag(code), name };
  }),
  { code: 'FIDE', flag: '♟️', name: 'Международная федерация (ФИДЕ)' }
];

export const LANGUAGES_90 = [
  'Русский', 'Беларуская', 'Старабеларуская', 'Русскій (1917)', 'Esperanto', 'English (UK)', 'English (US)', 'Español', 'Français', 'Deutsch',
  'Italiano', 'Português', 'Polski', 'Українська', 'Қазақша', 'Oʻzbekcha', '中文 (简体)', '中文 (繁體)', '日本語', '한국어',
  'العربية', 'עברית', 'हिन्दी', 'বাংলা', 'ਪੰਜਾਬੀ', 'தமிழ்', 'తెలుగు', 'मराठी', 'ગુજરાતી', 'اردو',
  'فارسی', 'Türkçe', 'Azərbaycan', 'Հայերեն', 'ქართული', 'Čeština', 'Slovenčina', 'Magyar', 'Română', 'Български',
  'Српски', 'Hrvatski', 'Slovenščina', 'Македонски', 'Shqip', 'Ελληνικά', 'Lietuvių', 'Latviešu', 'Eesti', 'Suomi',
  'Svenska', 'Norsk', 'Dansk', 'Íslenska', 'Nederlands', 'Afrikaans', 'Kiswahili', 'አማርኛ', 'Yorùbá', 'Igbo',
  'Hausa', 'isiZulu', 'Tiếng Việt', 'ภาษาไทย', 'Bahasa Indonesia', 'Bahasa Melayu', 'Tagalog', 'မြန်မာဘာသာ', 'ភាសាខ្មែរ', 'ລາວ',
  'Монгол', 'नेपाली', 'සිංහල', 'Kurdî', 'پښتو', 'Тоҷикӣ', 'Кыргызча', 'Türkmençe', 'Татарча', 'Башҡортса',
  'Чӑвашла', 'Нохчийн', 'Ирон', 'Cymraeg', 'Gaeilge', 'Gàidhlig', 'Català', 'Galego', 'Euskara', 'Malti'
];

const UI_DICT: Record<string, Record<string, string>> = {
  'Русский': { club: 'Шахматный Клуб FriedChess', playNow: 'Начать партию', loginPlay: 'Войти в клуб', academy: '🎓 Шахматная Академия ›', friends: '👥 Друзья и Соперники ›', recap: '🏆 Итоги года ›', navHome: '🏛️ Клуб', navPlay: '♟️ Играть', navCourses: '🎓 Академия', navProf: '👤 Профиль', settings: '⚙ Настройки клуба' },
  'Беларуская': { club: 'Шахматны Клуб FriedChess', playNow: 'Пачаць партыю', loginPlay: 'Увайсці ў клуб', academy: '🎓 Шахматная Акадэмія ›', friends: '👥 Сябры і Супернікі ›', recap: '🏆 Вынікі года ›', navHome: '🏛️ Клуб', navPlay: '♟️ Гуляць', navCourses: '🎓 Акадэмія', navProf: '👤 Профіль', settings: '⚙ Налады клуба' },
  'Esperanto': { club: 'Ŝakklubo FriedChess', playNow: 'Komenci ludon', loginPlay: 'Ensaluti', academy: '🎓 Ŝaka Akademio ›', friends: '👥 Amikoj kaj Kontraŭuloj ›', recap: '🏆 Jara Resumo ›', navHome: '🏛️ Klubo', navPlay: '♟️ Ludi', navCourses: '🎓 Akademio', navProf: '👤 Profilo', settings: '⚙ Agordoj' },
  'English (UK)': { club: 'FriedChess Grand Club', playNow: 'Start Match', loginPlay: 'Sign In', academy: '🎓 Chess Academy ›', friends: '👥 Friends & Rivals ›', recap: '🏆 Year in Review ›', navHome: '🏛️ Club', navPlay: '♟️ Play', navCourses: '🎓 Academy', navProf: '👤 Profile', settings: '⚙ Settings' },
};

export const tr = (lang: string, key: string): string => {
  const pack = UI_DICT[lang] || UI_DICT['English (UK)'];
  return pack[key] || UI_DICT['Русский'][key] || key;
};

export const LEGAL_CODEX = {
  rules: `УГОЛОВНО-ДИСЦИПЛИНАРНЫЙ РЕГЛАМЕНТ FRIEDCHESS (РЕДАКЦИЯ ФИДЕ-2027)

ГЛАВА I. ПРИНЦИПЫ ЧЕСТНОЙ ИГРЫ (FAIR PLAY)
Статья 1.1. Запрет внешнего анализа. Игроку категорически запрещается использовать во время рейтинговой или турнирной партии любые шахматные движки (Stockfish, Leela Chess Zero, Komodo и др.), дебютные книги, таблицы налимова или подсказки третьих лиц.
Статья 1.2. Алгоритмический контроль. Система античита FriedChess анализирует совпадение ходов с первой линией движка (ACPL), стабильность времени на ход и переключение вкладок. При превышении порога вероятности 99.4% выносится немедленный перманентный БАН без права амнистии.
Статья 1.3. Искусственное завышение рейтинга (Sandbagging & Boosting). Намеренный слив партий для снижения Эло или договорные матчи между своими аккаунтами караются обнулением рейтинга и блокировкой всех связанных учётных записей.

ГЛАВА II. ЭТИКА И ПОВЕДЕНИЕ В ЧАТЕ
Статья 2.1. Оскорбления и дискриминация. Запрещены угрозы, нецензурная брань, разжигание ненависти по национальному, расовому или религиозному признаку. Санкция: мут на 30 суток при первом нарушении, перманентный БАН при рецидиве.
Статья 2.2. Затягивание времени (Stalling). Намеренное бездействие в заведомо проигранной позиции (мат в 1–2 хода) с целью заставить соперника ждать истечения флага считается неспортивным поведением и влечёт предупреждение или временную блокировку.`,

  terms: `ПОЛЬЗОВАТЕЛЬСКОЕ СОГЛАШЕНИЕ FRIEDCHESS

Статья 1. Предмет соглашения. Настоящее соглашение регулирует порядок использования программного комплекса FriedChess (владелец и главный разработчик — Friedrich Pintschuk).
Статья 2. Регистрация и безопасность. Для участия в рейтинговых матчах, турнирах и дуэлях по сети обязательна регистрация с подтверждением электронной почты. Пользователь несет полную ответственность за сохранность пароля.
Статья 3. Платные подписки (PRO и ULTRA).
- Тариф PRO ($2/мес) предоставляет доступ к закрытому клубу легенд и Редактору доски.
- Тариф ULTRA ($5/мес) включает все привилегии PRO, тактический радар лучшего хода в матче и стартовый бонус +200 Эло.`,

  privacy: `ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ И ЗАЩИТЫ ДАННЫХ

Статья 1. Собираемые данные. Приложение FriedChess обрабатывает минимально необходимый объём данных: адрес электронной почты (для аутентификации и восстановления пароля через код), игровой никнейм, выбранный флаг страны, историю партий и рейтинг Эло.
Статья 2. Хранение и шифрование. Все персональные данные хранятся в изолированной базе данных Supabase с применением шифрования TLS 1.3 и политик разграничения доступа Row Level Security (RLS).`
};
