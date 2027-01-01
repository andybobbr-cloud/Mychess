import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kpamcececmutxdurlast.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_aaBSz8LirYvcAefUxlCxEg_3qsG1FDT';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});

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
