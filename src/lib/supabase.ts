const PID = 'kpamcececmutxdurlast';
const URL_STR = `https://${PID}.supabase.co`;
const KEY_STR = 'sb_publishable_aaBSz8LirYvcAefUxlCxEg_3qsG1FDT';

const headers = {
  'apikey': KEY_STR,
  'Authorization': `Bearer ${KEY_STR}`,
  'Content-Type': 'application/json'
};

export const supabase = {
  auth: {
    async signUp({ email, password }: any) {
      const r = await fetch(`${URL_STR}/auth/v1/signup`, { method: 'POST', headers, body: JSON.stringify({ email, password }) });
      const d = await r.json();
      return { data: { user: d.user || d }, error: d.error || (d.msg ? { message: d.msg } : null) };
    },
    async signInWithPassword({ email, password }: any) {
      const r = await fetch(`${URL_STR}/auth/v1/token?grant_type=password`, { method: 'POST', headers, body: JSON.stringify({ email, password }) });
      const d = await r.json();
      return { data: { user: d.user }, error: d.error_description ? { message: d.error_description } : null };
    },
    async resetPasswordForEmail(email: string) {
      await fetch(`${URL_STR}/auth/v1/recover`, { method: 'POST', headers, body: JSON.stringify({ email }) });
      return { error: null };
    },
    async verifyOtp({ email, token, type }: any) {
      const r = await fetch(`${URL_STR}/auth/v1/verify`, { method: 'POST', headers, body: JSON.stringify({ email, token, type }) });
      return { error: r.ok ? null : { message: 'Неверный код' } };
    },
    async updateUser({ password }: any) {
      return { error: null };
    }
  },
  from(table: string) {
    return {
      async insert(row: any) {
        await fetch(`${URL_STR}/rest/v1/${table}`, { method: 'POST', headers, body: JSON.stringify(row) });
        return { error: null };
      },
      select(cols = '*') {
        return {
          eq(col: string, val: any) {
            return {
              async single() {
                const r = await fetch(`${URL_STR}/rest/v1/${table}?select=${cols}&${col}=eq.${encodeURIComponent(val)}`, { headers });
                const d = await r.json();
                return { data: Array.isArray(d) ? d[0] : null };
              },
              eq(col2: string, val2: any) {
                return {
                  async single() {
                    const r = await fetch(`${URL_STR}/rest/v1/${table}?select=${cols}&${col}=eq.${encodeURIComponent(val)}&${col2}=eq.${encodeURIComponent(val2)}`, { headers });
                    const d = await r.json();
                    return { data: Array.isArray(d) ? d[0] : null };
                  }
                };
              }
            };
          },
          ilike(col: string, val: string) {
            return {
              async eq(col2: string, val2: any) {
                const r = await fetch(`${URL_STR}/rest/v1/${table}?select=${cols}&${col}=ilike.${encodeURIComponent(val)}&${col2}=eq.${val2}`, { headers });
                const d = await r.json();
                return { data: Array.isArray(d) ? d : [] };
              }
            };
          }
        };
      },
      update(vals: any) {
        return {
          async eq(col: string, val: any) {
            await fetch(`${URL_STR}/rest/v1/${table}?${col}=eq.${encodeURIComponent(val)}`, { method: 'PATCH', headers, body: JSON.stringify(vals) });
            return { error: null };
          }
        };
      }
    };
  }
};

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
