import { createClient } from '@supabase/supabase-js';

/** Ignora RLS. Use SOMENTE em código de servidor (rotas de API). Nunca importe em componentes 'use client'. */
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
