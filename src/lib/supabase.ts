import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_ANON_KEY = 'import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_ANON_KEY = 'ВСТАВЬ_СЮДА_СВОЙ_PUBLISHABLE_КЛЮЧ_ИЗ_SUPABASE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  elo: number;
  wins: number;
  losses: number;
  tier: 'free' | 'pro' | 'ultra' | 'dev';
  is_banned: boolean;
  ban_reason?: string;
  done_lessons: number[];
}

export const isCreator = (name: string) =>
  name.trim().toLowerCase() === 'friedrich pintschuk';
';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  elo: number;
  wins: number;
  losses: number;
  tier: 'free' | 'pro' | 'ultra' | 'dev';
  is_banned: boolean;
  ban_reason?: string;
  done_lessons: number[];
}

export const isCreator = (name: string) =>
  name.trim().toLowerCase() === 'friedrich pintschuk';
