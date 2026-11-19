import { NextResponse } from 'next/server';
import { getRequestUser } from '@/lib/supabase/request-user';
import { createAdminClient } from '@/lib/supabase/admin';
import { FREE_LIMIT, PRO_LIMIT } from '@/lib/billing';

export const runtime = 'nodejs';

/** Plano e uso do mês da pessoa logada (web ou app). Os limites vêm só do servidor. */
export async function GET(req: Request) {
  const user = await getRequestUser(req);
  if (!user) return NextResponse.json({ error: 'Entre na sua conta.' }, { status: 401 });

  const admin = createAdminClient();
  const month = `${new Date().toISOString().slice(0, 7)}-01`; // UTC, igual ao consume_analysis
  const [{ data: profile }, { data: usage }] = await Promise.all([
    admin.from('profiles').select('plan, current_period_end').eq('id', user.id).maybeSingle(),
    admin.from('usage').select('analyses').eq('user_id', user.id).eq('month', month).maybeSingle(),
  ]);

  const plan = profile?.plan === 'pro' ? 'pro' : 'free';
  return NextResponse.json({
    plan,
    used: usage?.analyses ?? 0,
    limit: plan === 'pro' ? PRO_LIMIT : FREE_LIMIT,
    periodEnd: profile?.current_period_end ?? null,
  });
}
