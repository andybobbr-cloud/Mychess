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
