import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://llceelxxfptrpcegufiw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_vEmjngOkcKm-B6f2XmBJfQ_cguOZmdf';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
