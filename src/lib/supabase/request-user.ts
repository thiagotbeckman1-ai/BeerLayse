import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Identifica quem está chamando a API.
 * - App mobile: cabeçalho `Authorization: Bearer <access_token>` (JWT do Supabase).
 * - Web: cookie de sessão.
 * O token é sempre validado pelo Supabase; nunca confie no conteúdo do JWT sem validar.
 */
export async function getRequestUser(req: Request) {
  const auth = req.headers.get('authorization');
  if (auth?.toLowerCase().startsWith('bearer ')) {
    const token = auth.slice(7).trim();
    const { data } = await createAdminClient().auth.getUser(token);
    return data.user ?? null;
  }
  const { data } = await createClient().auth.getUser();
  return data.user ?? null;
}
