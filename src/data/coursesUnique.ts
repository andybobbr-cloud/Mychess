export interface ChessCourse {
  id: number;
  cat: 'Дебюты' | 'Тактика' | 'Гамбиты' | 'Эндшпиль' | 'Мат в 1 ход';
  title: string;
  fen: string;
  sol: string;
  hint: string;
}

export const UNIQUE_COURSES: ChessCourse[] = [
  { id: 1, cat: 'Дебюты', title: '1. Детский мат: атака пункта f7', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Удар ферзём на незащищённую пешку f7' },
  { id: 2, cat: 'Дебюты', title: '2. Итальянская партия: развитие слона', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1c4', hint: 'Выведите белопольного слона на c4' },
  { id: 3, cat: 'Дебюты', title: '3. Испанская партия (Руй Лопес)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1b5', hint: 'Свяжите коня c6 слоном на b5' },
  { id: 4, cat: 'Гамбиты', title: '4. Королевский гамбит', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: 'f2f4', hint: 'Предложите жертву пешки f4 за центр' },
  { id: 5, cat: 'Гамбиты', title: '5. Ферзевый гамбит', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', sol: 'c2c4', hint: 'Подрыв центра ходом пешки c4' },
  { id: 6, cat: 'Тактика', title: '6. Королевская коневая вилка', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Шах конём с поля c7' },
  { id: 7, cat: 'Тактика', title: '7. Спёртый мат Филлидора', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Мат конём на f7 запертому королю' },
  { id: 8, cat: 'Тактика', title: '8. Мат по 8-й горизонтали', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Вторжение ладьи на последнюю линию' },
  { id: 9, cat: 'Мат в 1 ход', title: '9. Арабский мат ладьёй и конём', fen: '7k/6p1/5N2/8/8/8/8/R5K1 w - - 0 1', sol: 'a1a8', hint: 'Ладья ставит мат под защитой коня' },
  { id: 10, cat: 'Эндшпиль', title: '10. Превращение пешки в ферзя', fen: '8/1P6/8/8/8/8/k7/4K3 w - - 0 1', sol: 'b7b8', hint: 'Проведите пешку на поле превращения' }
];
