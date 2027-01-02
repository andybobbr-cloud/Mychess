import { createClient } from '@supabase/supabase-js';

const PID = 'kpamcececmutxdurlast';
const URL_STR = `https://${PID}.supabase.co`;
const KEY_STR = 'sb_publishable_aaBSz8LirYvcAefUxlCxEg_3qsG1FDT';

let client: any = null;
try {
  client = createClient(URL_STR, KEY_STR, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
} catch (e) {
  console.error('Supabase init error:', e);
}

export const supabase = client;

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  elo: number;
  wins: number;
  losses: number;
  tier: 'free' | 'pro' | 'ultra' | 'dev';
  is_banned: boolean;
  done_lessons: number[];
}

export const isCreator = (name: string) =>
  name.trim().toLowerCase() === 'friedrich pintschuk';
