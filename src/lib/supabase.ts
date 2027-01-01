import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = (SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true }
    })
  : null;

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
