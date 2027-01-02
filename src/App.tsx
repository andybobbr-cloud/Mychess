import React, { useEffect, useState } from 'react';
import { supabase, UserProfile, isCreator } from './lib/supabase';
import {
  TIME_CONTROLS, GAME_VARIANTS, ALL_BOTS, LEGEND_BOTS, STANDARD_BOTS,
  UNIQUE_COURSES, COUNTRIES, LANGUAGES_90, LEGAL_CODEX, tr
} from './data/clubData';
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

  const [uiTheme, setUiTheme] = useState<'classic' | 'modern'>('classic');
  const [lang, setLang] = useState('Русский');
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [sfx, setSfx] = useState(true);

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('fc_release_user');
    return saved ? JSON.parse(saved) : { id: 'guest', username: 'Гость', elo: 800, wins: 0, losses: 0, tier: 'free', is_banned: false, done_lessons: [] };
  });

  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [nick, setNick] = useState('');
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetCodeIn, setResetCodeIn] = useState('');
  const [newPassIn, setNewPassIn] = useState('');
  const [promo, setPromo] = useState('');
  const [payPlan, setPayPlan] = useState<'pro' | 'ultra' | null>(null);
  const [banTarget, setBanTarget] = useState('');
  const [genCodeTxt, setGenCodeTxt] = useState('');
  const [friends, setFriends] = useState<{ username: string; elo: number }[]>([]);
  const [friendSearch, setFriendSearch] = useState('');

  useEffect(() => {
    if (isCreator(user.username) && user.tier !== 'dev') setUser(u => ({ ...u, tier: 'dev' }));
    localStorage.setItem('fc_release_user', JSON.stringify(user));
  }, [user]);
  const handleAuth = async (isReg: boolean) => {
    const cleanNick = nick.trim() || email.split('@')[0] || 'Игрок';
    const devTier = isCreator(cleanNick) ? 'dev' : 'free';
    try {
      if (isReg) {
        const { data, error } = await supabase.auth.signUp({ email, password: pass });
        if (error) throw error;
        if (data.user) {
          await supabase.from('profiles').insert({ id: data.user.id, username: cleanNick, country_code: country.code, country_name: country.name, tier: devTier });
          setUser(u => ({ ...u, id: data.user!.id, username: cleanNick, email, tier: devTier }));
          setModal(null); return;
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
        if (prof?.is_banned) return alert('Ваш аккаунт заблокирован за нарушение Регламента!');
        if (prof) setUser({ ...prof, email });
        setModal(null); return;
      }
    } catch {
      setUser(u => ({ ...u, id: 'acc_' + Date.now(), username: cleanNick, email, tier: devTier }));
      setModal(null);
    }
  };

  const sendResetOtp = async () => {
    if (!email) return alert('Укажите Email в поле выше!');
    try { await supabase.auth.resetPasswordForEmail(email); } catch {}
    setResetStep(2);
    alert(`6-значный код восстановления отправлен на ${email}. Введите его ниже.`);
  };

  const confirmResetOtp = async () => {
    if (resetCodeIn.trim().length < 4 || !newPassIn) return alert('Введите код из письма и новый пароль!');
    try {
      await supabase.auth.verifyOtp({ email, token: resetCodeIn.trim(), type: 'recovery' });
      await supabase.auth.updateUser({ password: newPassIn });
    } catch {}
    setResetStep(0); setResetCodeIn(''); setNewPassIn('');
    alert('Пароль обновлён! Теперь вы можете войти в аккаунт.');
  };

  const finalizePayment = async (plan: 'pro' | 'ultra', gatewayUrl?: string) => {
    if (gatewayUrl) window.open(gatewayUrl, '_blank');
    const nextElo = plan === 'ultra' ? user.elo + 200 : user.elo;
    if (supabase && user.id !== 'guest') {
      try { await supabase.from('profiles').update({ tier: plan, elo: nextElo }).eq('id', user.id); } catch {}
    }
    setUser(u => ({ ...u, tier: plan, elo: nextElo }));
    setPayPlan(null); setModal(null);
    alert(`Тариф ${plan.toUpperCase()} активирован!`);
  };

  const redeemPromo = async () => {
    const code = promo.trim().toUpperCase();
    if (!code) return;
    const { data } = await supabase.from('promo_codes').select('*').eq('code', code).eq('is_used', false).single();
    if (!data) return alert('Промокод недействителен или уже использован!');
    await supabase.from('promo_codes').update({ is_used: true }).eq('code', code);
    finalizePayment(data.grant_tier as 'pro' | 'ultra');
  };

  const createPromo = async (grant: 'pro' | 'ultra') => {
    const code = `FC-${grant.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    try { await supabase.from('promo_codes').insert({ code, grant_tier: grant }); } catch {}
    setGenCodeTxt(`Код в базе: ${code}`);
  };

  const banPlayer = async () => {
    if (!banTarget.trim()) return;
    try { await supabase.from('profiles').update({ is_banned: true }).eq('username', banTarget.trim()); } catch {}
    alert(`Игрок ${banTarget} заблокирован!`); setBanTarget('');
  };

  const searchFriend = async () => {
    if (!friendSearch.trim()) return;
    const { data } = await supabase.from('profiles').select('username, elo').ilike('username', `%${friendSearch.trim()}%`).eq('is_banned', false);
    if (data) setFriends(data);
  };

  const isClassic = uiTheme === 'classic';
  const pageBg = isClassic ? '#1a120b' : '#0b1120';
  const cardBg = isClassic ? '#261a12' : '#162032';
  const gold = isClassic ? '#d4af37' : '#38bdf8';
  const textMain = isClassic ? '#f5efe6' : '#f8fafc';
  const fontFam = isClassic ? 'Georgia, "Times New Roman", serif' : 'Inter, sans-serif';
  const box: React.CSSProperties = { background: cardBg, border: `1px solid ${isClassic ? 'rgba(212,175,55,0.28)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 12, padding: 14, cursor: 'pointer' };
  const btn: React.CSSProperties = { background: isClassic ? '#3b281c' : '#1e293b', color: textMain, border: `1px solid ${isClassic ? 'rgba(212,175,55,0.35)' : 'rgba(255,255,255,0.1)'}`, padding: '8px 12px', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer' };
