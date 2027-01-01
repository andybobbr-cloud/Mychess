import React, { useEffect, useState } from 'react';
import { supabase, UserProfile, isCreator } from './lib/supabase';
import { TIME_CONTROLS, GAME_VARIANTS } from './data/gameData';
import { ALL_BOTS, LEGEND_BOTS, STANDARD_BOTS } from './data/bots260';
import { UNIQUE_COURSES } from './data/coursesUnique';
import { COUNTRIES, LANGUAGES_90, LEGAL_CODEX } from './data/worldAndLegal';
import { BoardArena } from './components/BoardArena';
import { YearRecap } from './components/YearRecap';

export default function App() {
  const [tab, setTab] = useState<'home' | 'play' | 'courses' | 'prof'>('home');
  const [inArena, setInArena] = useState(false);
  const [mode, setMode] = useState('classic');
  const [timeCtrl, setTimeCtrl] = useState(TIME_CONTROLS[4]);
  const [bot, setBot] = useState(STANDARD_BOTS[0]);
  const [botFilter, setBotFilter] = useState<'legends' | 'all'>('legends');
  const [courseIdx, setCourseIdx] = useState(0);
  const [devAction, setDevAction] = useState('');
  const [modal, setModal] = useState<string | null>(null);

  // Настройки интерфейса: 'classic' (старинный деревянный) или 'modern' (современный тёмный)
  const [uiTheme, setUiTheme] = useState<'classic' | 'modern'>('classic');
  const [lang, setLang] = useState('Русский');
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [sfx, setSfx] = useState(true);

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('fc_v3_user');
    return saved ? JSON.parse(saved) : { id: 'guest', username: 'Гость', elo: 800, wins: 0, losses: 0, tier: 'free', is_banned: false, done_lessons: [] };
  });

  // Поля авторизации и 2-шагового сброса пароля по коду
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [nick, setNick] = useState('');
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetCodeIn, setResetCodeIn] = useState('');
  const [newPassIn, setNewPassIn] = useState('');
  const [promo, setPromo] = useState('');
  const [banTarget, setBanTarget] = useState('');
  const [genCodeTxt, setGenCodeTxt] = useState('');
  const [friends, setFriends] = useState<{ username: string; elo: number }[]>([]);
  const [friendSearch, setFriendSearch] = useState('');

  useEffect(() => {
    if (isCreator(user.username) && user.tier !== 'dev') setUser(u => ({ ...u, tier: 'dev' }));
    localStorage.setItem('fc_v3_user', JSON.stringify(user));
  }, [user]);

  const handleAuth = async (isReg: boolean) => {
    if (!supabase) return alert('База данных не подключена');
    if (isReg) {
      const { data, error } = await supabase.auth.signUp({ email, password: pass });
      if (error) return alert(error.message);
      if (data.user) {
        const tier = isCreator(nick) ? 'dev' : 'free';
        await supabase.from('profiles').insert({ id: data.user.id, username: nick || email.split('@')[0], country_code: country.code, country_name: country.name, tier });
        setUser(u => ({ ...u, id: data.user!.id, username: nick || email.split('@')[0], email, tier }));
        setModal(null); alert('Регистрация в клубе FriedChess завершена!');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) return alert(error.message);
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
      if (prof?.is_banned) return alert('Ваш аккаунт ЗАБАНЕН за нарушение Регламента!');
      if (prof) setUser({ ...prof, email });
      setModal(null);
    }
  };

  // 2-шаговый сброс пароля: 1) Отправка 6-значного кода на Email -> 2) Ввод кода и нового пароля
  const sendResetOtp = async () => {
    if (!email || !supabase) return alert('Укажите Email в поле выше!');
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return alert('Ошибка: ' + error.message);
    setResetStep(2);
    alert(`6-значный код восстановления отправлен на ${email}. Введите его ниже!`);
  };

  const confirmResetOtp = async () => {
    if (!resetCodeIn || !newPassIn || !supabase) return alert('Введите код из письма и новый пароль!');
    const { error } = await supabase.auth.verifyOtp({ email, token: resetCodeIn.trim(), type: 'recovery' });
    if (error) return alert('Неверный или просроченный код: ' + error.message);
    await supabase.auth.updateUser({ password: newPassIn });
    setResetStep(0); setResetCodeIn(''); setNewPassIn('');
    alert('Пароль успешно изменён! Теперь вы можете войти.');
  };

  const buySubscription = async (plan: 'pro' | 'ultra') => {
    if (user.id === 'guest') { setModal('auth'); return alert('Для оформления подписки сначала войдите в аккаунт!'); }
    const nextElo = plan === 'ultra' ? user.elo + 200 : user.elo;
    if (supabase) await supabase.from('profiles').update({ tier: plan, elo: nextElo }).eq('id', user.id);
    setUser(u => ({ ...u, tier: plan, elo: nextElo }));
    setModal(null);
    alert(`Оплата прошла успешно! Тариф ${plan.toUpperCase()} активирован.`);
  };

  const redeemPromo = async () => {
    const code = promo.trim().toUpperCase();
    if (!code || !supabase) return;
    const { data } = await supabase.from('promo_codes').select('*').eq('code', code).eq('is_used', false).single();
    if (!data) return alert('Промокод недействителен или уже использован!');
    await supabase.from('promo_codes').update({ is_used: true }).eq('code', code);
    const nextTier = data.grant_tier as 'pro' | 'ultra';
    setUser(u => ({ ...u, tier: nextTier, elo: nextTier === 'ultra' ? u.elo + 200 : u.elo }));
    setModal(null); alert(`Промокод погашен! Тариф ${nextTier.toUpperCase()} активирован.`);
  };

  const createPromo = async (grant: 'pro' | 'ultra') => {
    const code = `FC-${grant.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (supabase) await supabase.from('promo_codes').insert({ code, grant_tier: grant });
    setGenCodeTxt(`Одноразовый код в базе: ${code}`);
  };

  const banPlayer = async () => {
    if (!banTarget.trim() || !supabase) return;
    await supabase.from('profiles').update({ is_banned: true, ban_reason: 'Статья 1.2 Регламента ФИДЕ' }).eq('username', banTarget.trim());
    alert(`Игрок ${banTarget} заблокирован на сервере!`); setBanTarget('');
  };

  const searchFriend = async () => {
    if (!friendSearch.trim() || !supabase) return;
    const { data } = await supabase.from('profiles').select('username, elo').ilike('username', `%${friendSearch.trim()}%`).eq('is_banned', false);
    if (data) setFriends(data);
  };

  // Переключение старинного классического и современного стиля
  const isClassic = uiTheme === 'classic';
  const pageBg = isClassic ? '#1a120b' : '#0b1120';
  const cardBg = isClassic ? '#261a12' : '#162032';
  const gold = isClassic ? '#d4af37' : '#38bdf8';
  const textMain = isClassic ? '#f5efe6' : '#f8fafc';
  const fontFam = isClassic ? 'Georgia, "Times New Roman", serif' : 'Inter, sans-serif';
  const box: React.CSSProperties = { background: cardBg, border: `1px solid ${isClassic ? 'rgba(212,175,55,0.28)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 12, padding: 14, cursor: 'pointer' };
  const btn: React.CSSProperties = { background: isClassic ? '#3b281c' : '#1e293b', color: textMain, border: `1px solid ${isClassic ? 'rgba(212,175,55,0.35)' : 'rgba(255,255,255,0.1)'}`, padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer' };
  return (
    <div style={{ maxWidth: 440, margin: '0 auto', padding: 12, paddingBottom: 80, minHeight: '100vh', background: pageBg, color: textMain, fontFamily: fontFam }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 0.5 }}>FRIED<span style={{ color: gold }}>CHESS</span> <span style={{ fontSize: 10, background: user.tier === 'dev' ? '#991b1b' : '#78350f', color: '#fff', padding: '2px 6px', borderRadius: 5 }}>{user.tier.toUpperCase()}</span></div>
        <div style={{ display: 'flex', gap: 6 }}>
          {user.tier === 'dev' && <button style={{ ...btn, background: '#991b1b' }} onClick={() => setModal('dev')}>⚡ DEV</button>}
          <button style={{ ...btn, borderColor: gold, color: gold }} onClick={() => setModal('pro')}>PRO / ULTRA</button>
          <button style={btn} onClick={() => setModal('settings')}>⚙</button>
        </div>
      </div>

      {tab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ ...box, textAlign: 'center', padding: 20, cursor: 'default' }}>
            <h1 style={{ fontSize: 22, marginBottom: 6, color: gold }}>Шахматный Клуб FriedChess</h1>
            <p style={{ fontSize: 13, opacity: 0.85, marginBottom: 16 }}>Классические традиции • 260 мастеров • 20 уникальных курсов</p>
            <button onClick={() => user.id === 'guest' ? setModal('auth') : setTab('play')} style={{ width: '100%', background: gold, color: '#1a120b', border: 'none', padding: 14, borderRadius: 12, fontSize: 16, fontWeight: 900 }}>
              {user.id === 'guest' ? 'ВОЙТИ ДЛЯ ИГРЫ' : 'НАЧАТЬ ПАРТИЮ'}
            </button>
          </div>
          <div style={box} onClick={() => setTab('courses')}><b>🎓 Академия (20 уникальных курсов) ›</b><span style={{ fontSize: 12, opacity: 0.75 }}>Дебюты, гамбиты, эндшпиль и тактика без повторов</span></div>
          <div style={box} onClick={() => setModal('friends')}><b>👥 Друзья и Поиск игроков ›</b><span style={{ fontSize: 12, opacity: 0.75 }}>Вызов на партию по сети</span></div>
          <div style={box} onClick={() => setModal('recap')}><b>🏆 Итоги года 2027 (Recap) ›</b><span style={{ fontSize: 12, opacity: 0.75 }}>Анимированные карточки достижений</span></div>
        </div>
      )}

      {tab === 'play' && !inArena && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ ...box, cursor: 'default' }}>
            <b>⏱️ Контроль времени: <span style={{ color: gold }}>{timeCtrl.name}</span></b>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginTop: 8 }}>
              {TIME_CONTROLS.map(tc => <button key={tc.id} onClick={() => setTimeCtrl(tc)} style={{ ...btn, padding: '6px 4px', fontSize: 11, background: timeCtrl.id === tc.id ? gold : undefined, color: timeCtrl.id === tc.id ? '#1a120b' : textMain }}>{tc.name}</button>)}
            </div>
          </div>
          <div style={box} onClick={() => setModal('bots')}><b>♟️ Соперник: {bot.country} {bot.name} ({bot.elo} Эло)</b><span style={{ fontSize: 12, opacity: 0.75 }}>Выбрать из 260 ботов и 10 Легенд</span></div>
          {GAME_VARIANTS.map(v => <div key={v.id} style={box} onClick={() => { if (user.id === 'guest') { setModal('auth'); return; } setMode(v.id); setInArena(true); }}><b>{v.name}</b><span style={{ fontSize: 12, opacity: 0.75 }}>{v.desc}</span></div>)}
        </div>
      )}

      {tab === 'play' && inArena && (
        <BoardArena mode={mode} timeCtrl={timeCtrl} bot={bot} courseIdx={courseIdx} userTier={user.tier} devAction={devAction} onBack={() => setInArena(false)} onWin={d => setUser(u => ({ ...u, wins: u.wins + 1, elo: u.elo + d }))} onCourseDone={i => setUser(u => ({ ...u, done_lessons: Array.from(new Set([...u.done_lessons, i])) }))} />
      )}

      {tab === 'courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {UNIQUE_COURSES.map((c, idx) => <div key={c.id} style={box} onClick={() => { setCourseIdx(idx); setMode('course'); setInArena(true); setTab('play'); }}><b>{c.title} {user.done_lessons.includes(idx) ? '✅' : ''}</b><span style={{ fontSize: 12, opacity: 0.75 }}>{c.cat} • {c.hint}</span></div>)}
        </div>
      )}

      {tab === 'prof' && (
        <div style={{ ...box, cursor: 'default', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>{country.flag} {user.username} ({user.tier.toUpperCase()})</b>
          <input value={user.username} onChange={e => setUser(u => ({ ...u, username: e.target.value }))} placeholder="Никнейм" style={btn} />
          <div style={{ fontSize: 13 }}>Страна: {country.flag} {country.name} • Эло: {user.elo} • Побед: {user.wins} • Курсов: {user.done_lessons.length}/20</div>
          <button style={{ ...btn, background: gold, color: '#1a120b' }} onClick={() => setModal('auth')}>{user.id === 'guest' ? 'Войти / Регистрация' : 'Сменить аккаунт'}</button>
          <div style={{ fontSize: 11, textAlign: 'center', opacity: 0.8 }}><u onClick={() => setModal('rules')}>Регламент и Бан</u> • <u onClick={() => setModal('terms')}>Условия</u> • <u onClick={() => setModal('privacy')}>Конфиденциальность</u></div>
        </div>
      )}

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: cardBg, borderTop: `1px solid ${gold}`, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', maxWidth: 440, margin: '0 auto' }}>
        {(['home', 'play', 'courses', 'prof'] as const).map(k => <button key={k} onClick={() => setTab(k)} style={{ background: 'none', border: 'none', color: tab === k ? gold : '#8c7a6b', padding: 12, fontWeight: 700, fontSize: 12 }}>{k === 'home' ? '🏛️ Клуб' : k === 'play' ? '♟️ Играть' : k === 'courses' ? '🎓 Курсы' : '👤 Профиль'}</button>)}
      </div>

      {modal === 'recap' && <YearRecap username={user.username} countryFlag={country.flag} elo={user.elo} wins={user.wins} lessonsDone={user.done_lessons.length} tier={user.tier} onClose={() => setModal(null)} />}

      {modal && modal !== 'recap' && (
        <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 200 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: cardBg, border: `1px solid ${gold}`, padding: 18, borderRadius: 16, width: '100%', maxWidth: 370, maxHeight: '85vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {modal === 'settings' && (<><b style={{ color: gold }}>⚙ Настройки клуба</b><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>Стиль интерфейса</span><select value={uiTheme} onChange={e => setUiTheme(e.target.value as any)} style={btn}><option value="classic">Старинный классический</option><option value="modern">Современный тёмный</option></select></div><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>Страна игрока</span><select value={country.code} onChange={e => setCountry(COUNTRIES.find(c => c.code === e.target.value) || COUNTRIES[0])} style={btn}>{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}</select></div><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>Язык (90 + Эсперанто)</span><select value={lang} onChange={e => setLang(e.target.value)} style={btn}>{LANGUAGES_90.map(l => <option key={l} value={l}>{l}</option>)}</select></div><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>Звуки фигур</span><input type="checkbox" checked={sfx} onChange={e => setSfx(e.target.checked)} /></div></>)}
            {modal === 'auth' && (<><b style={{ color: gold }}>Вход / Регистрация (Обязательно для игры)</b><input value={nick} onChange={e => setNick(e.target.value)} placeholder="Никнейм (Friedrich Pintschuk)" style={btn} /><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={btn} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Пароль" style={btn} /><u style={{ fontSize: 11, color: gold, cursor: 'pointer' }} onClick={() => setResetStep(1)}>Забыл пароль? (Сброс по коду)</u>{resetStep > 0 && (<div style={{ background: '#19110d', padding: 10, borderRadius: 10, display: 'flex', flexDirection: 'column', gap: 6 }}><button style={btn} onClick={sendResetOtp}>1. Отправить код на Email</button>{resetStep === 2 && (<><input value={resetCodeIn} onChange={e => setResetCodeIn(e.target.value)} placeholder="6-значный код из письма" style={btn} /><input type="password" value={newPassIn} onChange={e => setNewPassIn(e.target.value)} placeholder="Новый пароль" style={btn} /><button style={{ ...btn, background: gold, color: '#000' }} onClick={confirmResetOtp}>2. Сохранить новый пароль</button></>)}</div>)}<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}><button style={{ ...btn, background: gold, color: '#1a120b' }} onClick={() => handleAuth(true)}>Регистрация</button><button style={btn} onClick={() => handleAuth(false)}>Войти</button></div></>)}
            {modal === 'pro' && (
              <>
                <b style={{ color: gold }}>Подписки клуба FriedChess</b>
                <div style={box}>
                  <b>PRO • $2 / мес</b>
                  <span style={{ fontSize: 12 }}>Доступ к 10 Легендам (Карлсен, Фишер, Накамура...) и Редактору</span>
                  <button style={{ ...btn, background: gold, color: '#000', marginTop: 8, width: '100%' }} onClick={() => buySubscription('pro')}>Оплатить PRO ($2)</button>
                </div>
                <div style={box}>
                  <b>ULTRA • $5 / мес</b>
                  <span style={{ fontSize: 12 }}>Всё из PRO + Радар лучшего хода в партии + 200 Эло сразу</span>
                  <button style={{ ...btn, background: '#10b981', color: '#000', marginTop: 8, width: '100%' }} onClick={() => buySubscription('ultra')}>Оплатить ULTRA ($5)</button>
                </div>
                <input value={promo} onChange={e => setPromo(e.target.value)} placeholder="Или введите одноразовый промокод" style={btn} />
                <button style={btn} onClick={redeemPromo}>Активировать промокод</button>
              </>
            )}

            {modal === 'dev' && (
              <>
                <b style={{ color: '#f87171' }}>⚡ Пульт Разработчика</b>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button style={btn} onClick={() => createPromo('pro')}>Код PRO</button>
                  <button style={btn} onClick={() => createPromo('ultra')}>Код ULTRA</button>
                </div>
                <div style={{ fontSize: 12, color: gold }}>{genCodeTxt}</div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input value={banTarget} onChange={e => setBanTarget(e.target.value)} placeholder="Ник нарушителя" style={{ ...btn, flex: 1 }} />
                  <button style={{ ...btn, background: '#dc2626' }} onClick={banPlayer}>БАН</button>
                </div>
                <button style={btn} onClick={() => { setDevAction('queen'); setModal(null); }}>👑 Призвать ферзя</button>
                <button style={btn} onClick={() => { setDevAction('wipe'); setModal(null); }}>💥 Снести фигуры врага</button>
              </>
            )}

            {modal === 'bots' && (
              <>
                <b style={{ color: gold }}>Выбор соперника (260 ботов)</b>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button style={{ ...btn, background: botFilter === 'legends' ? gold : undefined, color: botFilter === 'legends' ? '#000' : textMain }} onClick={() => setBotFilter('legends')}>👑 10 Легенд (PRO)</button>
                  <button style={{ ...btn, background: botFilter === 'all' ? gold : undefined, color: botFilter === 'all' ? '#000' : textMain }} onClick={() => setBotFilter('all')}>♟️ Все 260 ботов</button>
                </div>
                {(botFilter === 'legends' ? LEGEND_BOTS : ALL_BOTS).map(b => (
                  <div key={b.id} style={box} onClick={() => { if (b.premium && user.tier === 'free') { setModal('pro'); return alert('Легенды доступны на тарифах PRO и ULTRA!'); } setBot(b); setModal(null); }}>
                    <b>{b.country} [{b.title}] {b.name} ({b.elo})</b>
                    <span style={{ fontSize: 11, opacity: 0.75 }}>{b.desc}</span>
                  </div>
                ))}
              </>
            )}

            {modal === 'friends' && (
              <>
                <b style={{ color: gold }}>Друзья и Поиск игроков</b>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input value={friendSearch} onChange={e => setFriendSearch(e.target.value)} placeholder="Ник игрока" style={{ ...btn, flex: 1 }} />
                  <button style={btn} onClick={searchFriend}>Найти</button>
                </div>
                {friends.map(f => <div key={f.username} style={box}><b>{f.username} ({f.elo} Эло)</b></div>)}
              </>
            )}

            {(modal === 'rules' || modal === 'terms' || modal === 'privacy') && (
              <>
                <b style={{ color: gold }}>Юридический кодекс</b>
                <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, lineHeight: 1.5, fontFamily: 'inherit' }}>{LEGAL_CODEX[modal]}</pre>
              </>
            )}

            <button style={btn} onClick={() => setModal(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
}
