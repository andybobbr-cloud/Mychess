window.LEGAL_TEXTS = {
  rules: `<b>Кодекс честной игры FriedChess</b><br><br>
    1. <b>Запрет посторонней помощи (Читерство):</b> строго запрещено использовать шахматные движки (Stockfish и др.), подсказчики ходов, таблицы эндшпилей или помощь других лиц во время рейтинговых и онлайн-партий.<br>
    2. <b>Уважение к соперникам:</b> запрещены оскорбления, угрозы, спам, намеренное затягивание времени (троллинг таймером) и искусственный слив рейтинга.<br>
    3. <b>Санкции за нарушения:</b> при обнаружении нечестной игры или нарушении правил сообщества аккаунт получает <b>перманентный БАН</b> без возврата средств за подписку PRO.`,
  privacy: `<b>Политика конфиденциальности</b><br><br>
    Мы уважаем вашу приватность. FriedChess собирает только минимально необходимые данные для работы профиля: ваш никнейм, email, игровой рейтинг Эло, историю партий и статус подписки PRO. Мы не передаём и не продаём ваши личные данные третьим лицам.`,
  terms: `<b>Условия пользования</b><br><br>
    Сервис FriedChess предоставляется «как есть». Подписка FriedChess PRO ($2/мес) открывает доступ к редактору доски и эксклюзивному оформлению. Администрация оставляет за собой право блокировать учётные записи при нарушении Кодекса честной игры.`
};

window.showLegal = type => {
  document.getElementById('legalBody').innerHTML = window.LEGAL_TEXTS[type] || '';
  openM('legalM');
};

window.handleAuth = isReg => {
  const email = document.getElementById('authEmail').value.trim();
  const pass = document.getElementById('authPass').value.trim();
  const nick = document.getElementById('authNick').value.trim();
  if (!email || pass.length < 4) { alert('Введите корректный Email и пароль (минимум 4 символа)'); return; }
  if (isReg && !document.getElementById('agreeTerms').checked) {
    alert('Для регистрации необходимо принять Правила честной игры, Условия и Политику конфиденциальности!');
    return;
  }
  USER.email = email;
  if (isReg && nick) USER.name = nick;
  USER.loggedIn = true;
  saveUser();
  if (window.renderProf) renderProf();
  closeM();
  alert(isReg ? `Аккаунт ${USER.name} успешно зарегистрирован!` : `С возвращением, ${USER.name}!`);
};

window.logoutUser = () => {
  USER.loggedIn = false;
  saveUser();
  if (window.renderProf) renderProf();
};
