import React, { useEffect, useState } from 'react';
import { supabase, UserProfile, isCreator } from './lib/supabase';
import { TIME_CONTROLS, GAME_VARIANTS, BOTS, COURSES_105 } from './data/gameData';
import { BoardArena } from './components/BoardArena';

export default function App() {
  const [tab, setTab] = useState<'home' | 'play' | 'courses' | 'prof'>('home');
  const [inArena, setInArena] = useState(false);
  const [mode, setMode] = useState('classic');
  const [timeCtrl, setTimeCtrl] = useState(TIME_CONTROLS[4]);
  const [bot, setBot] = useState(BOTS[0]);
  const [courseIdx, setCourseIdx] = useState(0);
  const [devAction, setDevAction] = useState('');
  const [modal, setModal] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('fc_react_user');
    return saved ? JSON.parse(saved) : { id: 'local', username: 'Игрок', elo: 800, wins: 0, losses: 0, tier: 'free', is_banned: false, done_lessons: [] };
  });

  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [nick, setNick] = useState('');
  const [promo, setPromo] = useState('');
  const [banTarget, setBanTarget] = useState('');
  const [genCodeTxt, setGenCodeTxt] = useState('');
  const [friends, setFriends] = useState<{ username: string; elo: number }[]>([]);
  const [friendSearch, setFriendSearch] = useState('');

  useEffect(() => {
    if (isCreator(user.username) && user.tier !== 'dev') {
      setUser(u => ({ ...u, tier: 'dev' }));
    }
    localStorage.setItem('fc_react_user', JSON.stringify(user));
  }, [user]);
  const handleAuth = async (isReg: boolean) => {
    if (!supabase) return alert('База данных не подключена');
    if (isReg) {
      const { data, error } = await supabase.auth.signUp({ email, password: pass });
      if (error) return alert(error.message);
      if (data.user) {
        const tier = isCreator(nick) ? 'dev' : 'free';
        await supabase.from('profiles').insert({ id: data.user.id, username: nick || email.split('@')[0], tier });
        setUser(u => ({ ...u, id: data.user!.id, username: nick || email.split('@')[0], email, tier }));
        setModal(null); alert('Регистрация успешна!');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) return alert(error.message);
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
      if (prof?.is_banned) return alert('Ваш аккаунт ЗАБАНЕН за нарушение правил!');
      if (prof) setUser({ ...prof, email });
      setModal(null);
    }
  };

  const resetPassword = async () => {
    if (!email || !supabase) return alert('Введите ваш Email в поле выше!');
    await supabase.auth.resetPasswordForEmail(email);
    alert('Письмо для сброса пароля отправлено на ' + email);
  };

  const redeemPromo = async () => {
    const code = promo.trim().toUpperCase();
    if (!code || !supabase) return;
    const { data } = await supabase.from('promo_codes').select('*').eq('code', code).eq('is_used', false).single();
    if (!data) return alert('Промокод недействителен или уже погашен!');
    await supabase.from('promo_codes').update({ is_used: true }).eq('code', code);
    const nextTier = data.grant_tier as 'pro' | 'ultra';
    setUser(u => ({ ...u, tier: nextTier, elo: nextTier === 'ultra' ? u.elo + 200 : u.elo }));
    setModal(null); alert(`Тариф ${nextTier.toUpperCase()} активирован!`);
  };

  const createPromo = async (grant: 'pro' | 'ultra') => {
    const code = `FC-${grant.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (supabase) await supabase.from('promo_codes').insert({ code, grant_tier: grant });
    setGenCodeTxt(`Одноразовый код в базе: ${code}`);
  };

  const banPlayer = async () => {
    if (!banTarget.trim() || !supabase) return;
    await supabase.from('profiles').update({ is_banned: true, ban_reason: 'Нарушение правил' }).eq('username', banTarget.trim());
    alert(`Игрок ${banTarget} получил серверный БАН!`); setBanTarget('');
  };

  const searchFriend = async () => {
    if (!friendSearch.trim() || !supabase) return;
    const { data } = await supabase.from('profiles').select('username, elo').ilike('username', `%${friendSearch.trim()}%`).eq('is_banned', false);
    if (data) setFriends(data);
  };

  const box: React.CSSProperties = { background: '#162032', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 14, cursor: 'pointer' };
  const btn: React.CSSProperties = { background: '#1e293b', color: '#fff', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer' };
  return (
    <div style={{ maxWidth: 440, margin: '0 auto', padding: 12, paddingBottom: 80, minHeight: '100vh', color: '#f8fafc', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 20, fontWeight: 900 }}>FRIED<span style={{ color: '#38bdf8' }}>CHESS</span> <span style={{ fontSize: 10, background: user.tier === 'dev' ? '#dc2626' : '#0284c7', padding: '2px 6px', borderRadius: 5 }}>{user.tier.toUpperCase()}</span></div>
        <div style={{ display: 'flex', gap: 6 }}>
          {user.tier === 'dev' && <button style={{ ...btn, background: '#991b1b' }} onClick={() => setModal('dev')}>⚡ DEV</button>}
          <button style={{ ...btn, borderColor: '#38bdf8', color: '#38bdf8' }} onClick={() => setModal('pro')}>PRO / ULTRA</button>
        </div>
      </div>

      {tab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ ...box, textAlign: 'center', padding: 20, cursor: 'default' }}>
            <h1 style={{ fontSize: 21, marginBottom: 6 }}>Шахматы нового уровня</h1>
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>Движок Lichess • Реальные игроки • 105 курсов</p>
            <button onClick={() => setTab('play')} style={{ width: '100%', background: '#10b981', color: '#06281e', border: 'none', padding: 14, borderRadius: 12, fontSize: 16, fontWeight: 900 }}>ИГРАТЬ СЕЙЧАС</button>
          </div>
          <div style={box} onClick={() => setTab('courses')}><b>🎓 Академия и 105 курсов ›</b><span style={{ fontSize: 12, color: '#94a3b8' }}>Дебюты, гамбиты и тактика</span></div>
          <div style={box} onClick={() => { setMode('course'); setCourseIdx(Math.floor(Math.random() * 105)); setInArena(true); setTab('play'); }}><b>🎯 Практика (Тактика) ›</b><span style={{ fontSize: 12, color: '#94a3b8' }}>Случайная задача</span></div>
          <div style={box} onClick={() => setModal('friends')}><b>👥 Друзья (Онлайн поиск) ›</b><span style={{ fontSize: 12, color: '#94a3b8' }}>Поиск реальных игроков в базе</span></div>
          <div style={box} onClick={() => setModal('wrapped')}><b>🏆 Итоги года 2027 ›</b><span style={{ fontSize: 12, color: '#94a3b8' }}>Ваша статистика и титул</span></div>
        </div>
      )}

      {tab === 'play' && !inArena && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ ...box, cursor: 'default' }}>
            <b>⏱️ Контроль времени: <span style={{ color: '#38bdf8' }}>{timeCtrl.name}</span></b>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 5, marginTop: 8 }}>
              {TIME_CONTROLS.map(tc => <button key={tc.id} onClick={() => setTimeCtrl(tc)} style={{ ...btn, padding: '6px 4px', fontSize: 11, background: timeCtrl.id === tc.id ? '#38bdf8' : '#1e293b', color: timeCtrl.id === tc.id ? '#082f49' : '#fff' }}>{tc.name}</button>)}
            </div>
          </div>
          <div style={box} onClick={() => setModal('bots')}><b>⚙️ Соперник: {bot.name} ({bot.elo})</b><span style={{ fontSize: 12, color: '#94a3b8' }}>Нажмите для выбора бота</span></div>
          {GAME_VARIANTS.map(v => <div key={v.id} style={box} onClick={() => { setMode(v.id); setInArena(true); }}><b>{v.name}</b><span style={{ fontSize: 12, color: '#94a3b8' }}>{v.desc}</span></div>)}
        </div>
      )}

      {tab === 'play' && inArena && (
        <BoardArena mode={mode} timeCtrl={timeCtrl} bot={bot} courseIdx={courseIdx} userTier={user.tier} devAction={devAction} onBack={() => setInArena(false)} onWin={d => setUser(u => ({ ...u, wins: u.wins + 1, elo: u.elo + d }))} onCourseDone={i => setUser(u => ({ ...u, done_lessons: Array.from(new Set([...u.done_lessons, i])) }))} />
      )}

      {tab === 'courses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {COURSES_105.map(c => <div key={c.id} style={box} onClick={() => { setCourseIdx(c.id); setMode('course'); setInArena(true); setTab('play'); }}><b>{c.title} {user.done_lessons.includes(c.id) ? '✅' : ''}</b><span style={{ fontSize: 12, color: '#94a3b8' }}>{c.cat} • {c.hint}</span></div>)}
        </div>
      )}

      {tab === 'prof' && (
        <div style={{ ...box, cursor: 'default', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b>Профиль • {user.username} ({user.tier.toUpperCase()})</b>
          <input value={user.username} onChange={e => setUser(u => ({ ...u, username: e.target.value }))} placeholder="Ваш никнейм" style={{ background: '#0b1120', color: '#fff', border: '1px solid #334155', padding: 8, borderRadius: 8 }} />
          <div style={{ fontSize: 13, color: '#cbd5e1' }}>Рейтинг Эло: {user.elo} • Побед: {user.wins} • Уроков: {user.done_lessons.length}/105</div>
          <button style={{ ...btn, background: '#10b981', color: '#000' }} onClick={() => setModal('auth')}>Войти / Регистрация</button>
          <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center' }}><u onClick={() => setModal('rules')}>Правила и Бан</u> • <u onClick={() => setModal('privacy')}>Конфиденциальность</u></div>
        </div>
      )}

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', maxWidth: 440, margin: '0 auto' }}>
        {(['home', 'play', 'courses', 'prof'] as const).map(k => <button key={k} onClick={() => setTab(k)} style={{ background: 'none', border: 'none', color: tab === k ? '#38bdf8' : '#64748b', padding: 12, fontWeight: 700, fontSize: 12 }}>{k === 'home' ? '🏠 Главная' : k === 'play' ? '♟️ Играть' : k === 'courses' ? '🎓 Курсы' : '👤 Профиль'}</button>)}
      </div>

      {modal && (
        <div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 200 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: '#162032', padding: 18, borderRadius: 16, width: '100%', maxWidth: 360, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {modal === 'auth' && (<><b>Аккаунт FriedChess</b><input value={nick} onChange={e => setNick(e.target.value)} placeholder="Ник (Friedrich Pintschuk)" style={btn} /><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" style={btn} /><input type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="Пароль" style={btn} /><u style={{ fontSize: 11, color: '#38bdf8', cursor: 'pointer' }} onClick={resetPassword}>Забыл пароль?</u><button style={{ ...btn, background: '#10b981', color: '#000' }} onClick={() => handleAuth(true)}>Регистрация</button><button style={btn} onClick={() => handleAuth(false)}>Войти</button></>)}
            {modal === 'pro' && (<><b>Тарифы PRO ($2) и ULTRA ($5)</b><input value={promo} onChange={e => setPromo(e.target.value)} placeholder="Одноразовый промокод" style={btn} /><button style={{ ...btn, background: '#38bdf8', color: '#000' }} onClick={redeemPromo}>Активировать</button></>)}
            {modal === 'dev' && (<><b style={{ color: '#f87171' }}>⚡ Пульт Разработчика</b><button style={btn} onClick={() => createPromo('pro')}>Создать код PRO</button><button style={btn} onClick={() => createPromo('ultra')}>Создать код ULTRA</button><div style={{ fontSize: 12, color: '#38bdf8' }}>{genCodeTxt}</div><input value={banTarget} onChange={e => setBanTarget(e.target.value)} placeholder="Ник для БАНа" style={btn} /><button style={{ ...btn, background: '#dc2626' }} onClick={banPlayer}>БАН</button><button style={btn} onClick={() => { setDevAction('queen'); setModal(null); }}>👑 Призвать ферзя</button><button style={btn} onClick={() => { setDevAction('wipe'); setModal(null); }}>💥 Снести фигуры врага</button></>)}
            {modal === 'bots' && (<><b>Выбор бота</b>{BOTS.map(b => <div key={b.name} style={box} onClick={() => { setBot(b); setModal(null); }}><b>{b.name} ({b.elo})</b></div>)}</>)}
            {modal === 'friends' && (<><b>Друзья</b><input value={friendSearch} onChange={e => setFriendSearch(e.target.value)} placeholder="Ник игрока" style={btn} /><button style={btn} onClick={searchFriend}>Найти</button>{friends.map(f => <div key={f.username} style={box}><b>{f.username} ({f.elo})</b></div>)}</>)}
            {modal === 'wrapped' && (<><b>🏆 Итоги года 2027</b><div>{user.username}: {user.elo} Эло, Побед: {user.wins}, Уроков: {user.done_lessons.length}/105</div></>)}
            {modal === 'rules' && (<><b>Правила и Бан</b><p style={{ fontSize: 12 }}>Читы и оскорбления = перманентный БАН.</p></>)}
            {modal === 'privacy' && (<><b>Политика</b><p style={{ fontSize: 12 }}>Данные защищены в Supabase.</p></>)}
            <button style={btn} onClick={() => setModal(null)}>Закрыть</button>
          </div>
        </div>
      )}
    </div>
  );
}
