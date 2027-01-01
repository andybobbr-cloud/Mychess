window.LANGS = Array.of(
  Array.of('ru','Русский'),Array.of('by','Беларуская'),Array.of('sby','Старабеларуская'),Array.of('ru1917','Русскій (1917)'),Array.of('pirate','Пиратский'),
  Array.of('en','English (UK)'),Array.of('us','English (US)'),Array.of('ca','English (CA)'),Array.of('es','Español'),Array.of('mx','Español (MX)'),Array.of('pt','Português'),
  Array.of('ar','العربية'),Array.of('he','עברית'),Array.of('de','Deutsch'),Array.of('fr','Français'),Array.of('it','Italiano'),Array.of('nl','Nederlands'),
  Array.of('pl','Polski'),Array.of('uk','Українська'),Array.of('lt','Lietuvių'),Array.of('lv','Latviešu'),Array.of('et','Eesti'),Array.of('cs','Čeština'),
  Array.of('hr','Hrvatski'),Array.of('sr','Српски'),Array.of('ro','Română'),Array.of('md','Moldovenească'),Array.of('hu','Magyar'),Array.of('no','Norsk'),
  Array.of('sv','Svenska'),Array.of('fi','Suomi'),Array.of('uz','Oʻzbekcha'),Array.of('kk','Қазақша'),Array.of('zh','中文'),Array.of('ja','日本語'),Array.of('ko','한국어'),Array.of('hi','हिन्दी')
);

const T_PACK = {
  ru: Array.of('Главная','Играть','Курсы','Профиль','Шахматы нового уровня','Играй против ботов, с друзьями или проходи 105 курсов','ИГРАТЬ СЕЙЧАС','🎓 Академия и 105 курсов ›','Дебюты, гамбиты и тактика','🎯 Практика (Тактика) ›','Случайная задача','👥 Друзья ›','Вызов на дуэль','🏆 Итоги года ›','Твоя статистика и титул','👑 Редактор доски (PRO) ›','Свои позиции','‹ Режимы','Назад','Заново','Ваш ход','Думает...','МАТ!','Урок пройден!'),
  by: Array.of('Галоўная','Гуляць','Курсы','Профіль','Шахматы новага ўзроўню','Гуляй супраць ботаў і праходзь 105 курсаў','ГУЛЯЦЬ ЗАРАЗ','🎓 Акадэмія і 105 курсаў ›','Дэбюты, гамбіты і тактыка','🎯 Практыка ›','Выпадковая задача','👥 Сябры ›','Выклік на дуэль','🏆 Вынікі года ›','Твая статыстыка','👑 Рэдактар дошкі (PRO) ›','Свае пазіцыі','‹ Рэжымы','Назад','Нанова','Ваш ход','Думае...','МАТ!','Урок пройдзены!'),
  sby: Array.of('Головная','Играти','Наука','Грамота','Шахматы новыя','Бийся съ ратью и учися','ИГРАТИ ЗАРАЗЪ','🎓 Наука (105 уроковъ) ›','Початки и хитрости','🎯 Ратный трудъ ›','Случайная задача','👥 Дружина ›','Вызовъ на бой','🏆 Итоги лѣта ›','Твоя грамота','👑 Писарь (PRO) ›','Поставь рать','‹ Назадъ','Воротить','Снова','Твой ходъ','Мыслитъ...','МАТЪ!','Наука пройдена!'),
  ru1917: Array.of('Главная','Играть','Курсы','Профиль','Шахматы новаго уровня','Играйте противъ ботовъ и изучайте 105 курсовъ','ИГРАТЬ СЕЙЧАСЪ','🎓 Академія (105 курсовъ) ›','Дебюты и тактика','🎯 Практика ›','Случайная задача','👥 Друзья ›','Вызовъ на поединокъ','🏆 Итоги года ›','Ваша статистика','👑 Редакторъ (PRO) ›','Свои позиціи','‹ Режимы','Назадъ','Заново','Вашъ ходъ','Размышляетъ...','МАТЪ!','Урокъ пройденъ!'),
  pirate: Array.of('Палуба','В бой!','Карты','Журнал','На абордаж, салага!','Сразись с корсарами и найди 105 кладов','ПОДНЯТЬ ПАРУСА!','🎓 Карты сокровищ (105) ›','Ловушки старых пиратов','🎯 Тренировка ›','Морская схватка','👥 Команда ›','Дуэль на шпагах','🏆 Итоги плавания ›','Твои трофеи','👑 Мостик капитана (PRO) ›','Расставь свой флот','‹ Назад','Отмена','Заново','Твой выстрел!','Палит...','НА ДНО! МАТ!','Клад твой!'),
  es: Array.of('Inicio','Jugar','Cursos','Perfil','Ajedrez de otro nivel','Juega contra bots y domina 105 cursos','JUGAR AHORA','🎓 Academia y 105 cursos ›','Aperturas, gambitos y táctica','🎯 Práctica ›','Problema aleatorio','👥 Amigos ›','Retar a duelo','🏆 Resumen 2026 ›','Tus estadísticas','👑 Editor (PRO) ›','Tus posiciones','‹ Modos','Atrás','Reiniciar','Tu turno','Pensando...','¡JAQUE MATE!','¡Completado!'),
  de: Array.of('Start','Spielen','Kurse','Profil','Schach auf neuem Level','Spiele gegen Bots und meistere 105 Kurse','JETZT SPIELEN','🎓 Akademie & 105 Kurse ›','Eröffnungen und Taktik','🎯 Praxis ›','Zufallsaufgabe','👥 Freunde ›','Herausfordern','🏆 Jahresrückblick ›','Deine Statistik','👑 Editor (PRO) ›','Eigene Stellungen','‹ Modi','Zurück','Neu','Dein Zug','Denkt...','SCHACHMATT!','Geschafft!'),
  fr: Array.of('Accueil','Jouer','Cours','Profil','Échecs nouvelle génération','Jouez contre des bots et maîtrisez 105 cours','JOUER MAINTENANT','🎓 Académie & 105 cours ›','Ouvertures et tactiques','🎯 Pratique ›','Problème aléatoire','👥 Amis ›','Défier en duel','🏆 Bilan 2026 ›','Vos statistiques','👑 Éditeur (PRO) ›','Vos positions','‹ Modes','Annuler','Rejouer','À vous','Réfléchit...','ÉCHEC ET MAT !','Terminé !'),
  uk: Array.of('Головна','Грати','Курси','Профіль','Шахи нового рівня','Грай проти ботів та пройди 105 курсів','ГРАТИ ЗАРАЗ','🎓 Академія та 105 курсів ›','Дебюти та тактика','🎯 Практика ›','Випадкова задача','👥 Друзі ›','Виклик на дуель','🏆 Підсумки року ›','Твоя статистика','👑 Редактор (PRO) ›','Свої позиції','‹ Режими','Назад','Заново','Ваш хід','Думає...','МАТ!','Пройдено!'),
  pl: Array.of('Główna','Graj','Kursy','Profil','Szachy nowego poziomu','Graj z botami i ukończ 105 kursów','GRAJ TERAZ','🎓 Akademia i 105 kursów ›','Debiuty i taktyka','🎯 Praktyka ›','Losowe zadanie','👥 Znajomi ›','Wyzwij na pojedynek','🏆 Podsumowanie roku ›','Twoje statystyki','👑 Edytor (PRO) ›','Własne pozycje','‹ Tryby','Cofnij','Od nowa','Twój ruch','Myśli...','SZACH-MAT!','Ukończono!'),
  ar: Array.of('الرئيسية','العب','الدروس','الملف','شطرنج الجيل الجديد','العب ضد البوت وتعلم 105 درساً','العب الآن','🎓 الأكاديمية و 105 درس ›','الافتتاحيات والتكتيك','🎯 تدريب ›','لغز عشوائي','👥 الأصدقاء ›','تحدي صديق','🏆 حصاد العام ›','إحصائياتك','👑 المحرر (PRO) ›','أوضاع خاصة','‹ الأوضاع','تراجع','إعادة','دورك','يفكر...','كش ملك!','أحسنت!'),
  ko: Array.of('홈','플레이','강좌','프로필','차세대 체스','봇과 대결하고 105개 강좌를 마스터하세요','지금 플레이','🎓 아카데미 및 105강 ›','오프닝과 전술','🎯 연습 ›','무작위 퍼즐','👥 친구 ›','대결 신청','🏆 연말 결산 ›','나의 통계','👑 편집기 (PRO) ›','나만의 포지션','‹ 모드','무르기','다시','당신 차례','생각 중...','체크메이트!','완료!'),
  zh: Array.of('首页','开始游戏','课程','个人资料','新一代国际象棋','挑战机器人并掌握105节课程','立即开始','🎓 学院与105课 ›','开局与战术','🎯 练习 ›','随机谜题','👥 好友 ›','发起对决','🏆 年度总结 ›','你的统计','👑 编辑器 (PRO) ›','自定义局面','‹ 模式','悔棋','重来','轮到你了','思考中...','将死！','完成！'),
  ja: Array.of('ホーム','プレイ','講座','プロフィール','次世代チェス','ボット対戦と105の講座をマスター','今すぐプレイ','🎓 アカデミー (105講座) ›','定跡とタクティクス','🎯 練習 ›','ランダム問題','👥 フレンド ›','対戦を申し込む','🏆 年間まとめ ›','あなたの統計','👑 エディタ (PRO) ›','カスタム配置','‹ モード','待った','やり直し','あなたの番','思考中...','チェックメイト！','クリア！'),
  hi: Array.of('होम','खेलें','कोर्स','प्रोफ़ाइल','अगली पीढ़ी का शतरंज','बॉट्स के साथ खेलें और 105 कोर्स सीखें','अभी खेलें','🎓 अकादमी और 105 कोर्स ›','ओपनिंग और रणनीति','🎯 अभ्यास ›','रैंडम पहेली','👥 दोस्त ›','चुनौती दें','🏆 वार्षिक सारांश ›','आपके आंकड़े','👑 एडिटर (PRO) ›','कस्टम पोज़िशन','‹ मोड','वापस','फिर से','आपकी चाल','सोच रहा है...','शह और मात!','पूरा हुआ!'),
  en: Array.of('Home','Play','Courses','Profile','Next-Gen Chess','Play bots, friends and master 105 courses','PLAY NOW','🎓 Academy & 105 Courses ›','Openings, gambits & tactics','🎯 Practice (Tactics) ›','Random puzzle','👥 Friends ›','Challenge to duel','🏆 2026 Wrapped ›','Your stats & title','👑 Board Editor (PRO) ›','Custom positions','‹ Modes','Undo','Restart','Your turn','Thinking...','CHECKMATE!','Lesson solved!')
};

const T_KEYS = 'home,play,courses,prof,heroT,heroS,startBtn,cCard,cSub,pCard,pSub,fCard,fSub,wCard,wSub,eCard,eSub,back,undo,again,turn,think,mate,solved'.split(',');
window.curLang = 'ru';
window.t = k => {
  const idx = T_KEYS.indexOf(k);
  const l = curLang === 'by' ? T_PACK.by : curLang === 'sby' ? T_PACK.sby : curLang === 'ru1917' ? T_PACK.ru1917 : curLang === 'pirate' ? T_PACK.pirate : (curLang === 'es' || curLang === 'mx' || curLang === 'pt') ? T_PACK.es : curLang === 'de' ? T_PACK.de : (curLang === 'fr' || curLang === 'it') ? T_PACK.fr : curLang === 'uk' ? T_PACK.uk : curLang === 'pl' ? T_PACK.pl : (curLang === 'ar' || curLang === 'he') ? T_PACK.ar : curLang === 'ko' ? T_PACK.ko : curLang === 'zh' ? T_PACK.zh : curLang === 'ja' ? T_PACK.ja : curLang === 'hi' ? T_PACK.hi : curLang === 'ru' ? T_PACK.ru : T_PACK.en;
  return (idx >= 0 && l.at(idx)) ? l.at(idx) : k;
};

window.BOTS = Array.of(
  { name: 'Тимми (Новичок)', elo: 250, desc: 'Часто зевает фигуры и играет случайно', blunder: 0.78, depth: 1 },
  { name: 'Клара (Любитель)', elo: 650, desc: 'Любит ранние атаки ферзём', blunder: 0.45, depth: 1 },
  { name: 'Виктор (Клубный)', elo: 1200, desc: 'Ищет тактические вилки и связки', blunder: 0.18, depth: 4 },
  { name: 'Елена (Мастер)', elo: 1800, desc: 'Сильная позиционная игра', blunder: 0.04, depth: 10 },
  { name: 'Арес (Гроссмейстер)', elo: 2600, desc: 'Максимальная мощь Stockfish', blunder: 0, depth: 15 }
);

const L_TEMPLATES = Array.of(
  { cat: 'Дебюты', title: 'Штурм пункта f7 (Детский мат)', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3', sol: 'h5f7', hint: 'Заберите пешку на f7 ферзём!' },
  { cat: 'Тактика', title: 'Коневая вилка на короля', fen: '4k3/8/8/3N4/8/8/8/4K3 w - - 0 1', sol: 'd5c7', hint: 'Прыгните конём на c7!' },
  { cat: 'Гамбиты', title: 'Королевский гамбит', fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', sol: 'f2f4', hint: 'Сыграйте пешкой f4 для вскрытия центра!' },
  { cat: 'Эндшпиль', title: 'Линейный мат ладьёй', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', sol: 'd1d8', hint: 'Поднимите ладью на 8-ю горизонталь!' },
  { cat: 'Тактика', title: 'Спёртый мат конём в углу', fen: '6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1', sol: 'h6f7', hint: 'Поставьте мат конём на f7!' },
  { cat: 'Дебюты', title: 'Итальянская партия', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', sol: 'f1c4', hint: 'Выведите слона на активное поле c4!' },
  { cat: 'Гамбиты', title: 'Ферзевый гамбит', fen: 'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2', sol: 'c2c4', hint: 'Атакуйте пешку d5 ходом c4!' }
);

window.COURSES = new Array();
for (let i = 0; i < 105; i++) {
  const b = L_TEMPLATES.at(i % L_TEMPLATES.length);
  window.COURSES.push({ cat: b.cat, title: `Урок #${i + 1}: ${b.title}`, fen: b.fen, sol: b.sol, hint: b.hint });
}

window.USER = { name: 'Игрок', elo: 800, wins: 0, losses: 0, pro: false, ultra: false, dev: false, loggedIn: false, email: '', done: new Array() };
try { const s = JSON.parse(localStorage.getItem('fc_user_v2')); if (s) window.USER = Object.assign(window.USER, s); } catch (e) {}
window.saveUser = () => {
  localStorage.setItem('fc_user_v2', JSON.stringify(window.USER));
  document.body.classList.toggle('is-pro', !!USER.pro || !!USER.ultra || !!USER.dev);
  document.body.classList.toggle('is-ultra', !!USER.ultra || !!USER.dev);
  document.body.classList.toggle('is-dev', !!USER.dev);
  const tier = USER.dev ? 'DEV' : USER.ultra ? 'ULTRA' : USER.pro ? 'PRO' : 'FREE';
  const b = document.getElementById('topBadge'); if (b) { b.innerText = tier; b.style.display = tier === 'FREE' ? 'none' : 'inline-block'; }
  const db = document.getElementById('devBtn'); if (db) db.style.display = USER.dev ? 'inline-block' : 'none';
  const ub = document.getElementById('ultraHintBtn'); if (ub) ub.style.display = (USER.ultra || USER.dev) ? 'flex' : 'none';
};
