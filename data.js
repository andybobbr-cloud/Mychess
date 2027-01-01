window.BOTS = [
  { id: 'timmy', name: 'Тимми (Новичок)', elo: 250, style: 'Часто зевает фигуры и играет случайно', blunder: 0.78, depth: 1 },
  { id: 'clara', name: 'Клара (Любитель)', elo: 650, style: 'Любит выводить ферзя пораньше', blunder: 0.45, depth: 1 },
  { id: 'viktor', name: 'Виктор (Тактик)', elo: 1200, style: 'Агрессивный стиль, ищет вилки и связки', blunder: 0.18, depth: 4 },
  { id: 'elena', name: 'Елена (Стратег)', elo: 1800, style: 'Надёжная защита и игра по центру', blunder: 0.04, depth: 10 },
  { id: 'magnus', name: 'Арес (Гроссмейстер)', elo: 2600, style: 'Беспощадный счёт вариантов Stockfish', blunder: 0, depth: 15 }
];

window.OPENINGS = [
  { name: 'Королевский гамбит', eco: 'C30', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4PP2/8/PPPP2PP/RNBQKBNR b KQkq - 0 2', moves: '1. e4 e5 2. f4', desc: 'Острая жертва пешки ради быстрого вскрытия линии f и атаки на короля.' },
  { name: 'Итальянская партия', eco: 'C50', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3', moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4', desc: 'Классический дебют с быстрым давлением на слабое поле f7.' },
  { name: 'Гамбит Эванса', eco: 'C51', fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/1PB1P3/5N2/P1PP1PPP/RNBQK2R b KQkq - 0 4', moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4', desc: 'Жертва крайней пешки b4 для захвата центра и стремительного темпа.' },
  { name: 'Сицилианская защита', eco: 'B20', fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', moves: '1. e4 c5', desc: 'Самый популярный и острый ответ чёрных на 1. e4 с асимметричной борьбой.' },
  { name: 'Защита Каро-Канн', eco: 'B10', fen: 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', moves: '1. e4 c6', desc: 'Сверхнадёжная крепость с подготовкой контрудара d7-d5.' },
  { name: 'Французская защита', eco: 'C00', fen: 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', moves: '1. e4 e6', desc: 'Плотная пешечная структура и контратака ферзевого фланга.' },
  { name: 'Ферзевый гамбит', eco: 'D06', fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2', moves: '1. d4 d5 2. c4', desc: 'Фундаментальный дебют: белые предлагают пешку c4 за контроль над центром.' },
  { name: 'Лондонская система', eco: 'D02', fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/5N2/PPP1PPPP/RN1QKB1R b KQkq - 3 3', moves: '1. d4 d5 2. Nf3 Nf6 3. Bf4', desc: 'Универсальная схема развития слона на f4, которую легко выучить.' },
  { name: 'Староиндийская защита', eco: 'E60', fen: 'rnbqkb1r/pppppp1p/5np1/8/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3', moves: '1. d4 Nf6 2. c4 g6', desc: 'Гипермодернистский дебют с фианкетто слона и мощной атакой на короля.' },
  { name: 'Скандинавская защита', eco: 'B01', fen: 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', moves: '1. e4 d5', desc: 'Немедленный удар по центральной пешке белых на первом же ходу.' }
];

window.USER = JSON.parse(localStorage.getItem('fried_user') || '{"name":"Игрок","elo":800,"wins":0,"losses":0,"pro":false}');
window.saveUser = () => {
  localStorage.setItem('fried_user', JSON.stringify(window.USER));
  document.body.classList.toggle('is-pro', !!window.USER.pro);
  const el = document.getElementById('profStats');
  if (el) el.innerText = `${window.USER.name} • Эло: ${window.USER.elo} • Побед: ${window.USER.wins} / Поражений: ${window.USER.losses}`;
};

window.activatePro = code => {
  if (code.trim().toUpperCase() === 'FRIED2027') {
    window.USER.pro = true; window.saveUser();
    return true;
  }
  return false;
};
