import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { data: { user } } = await createClient().auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', req.url), 303);

  const base = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;
  const { data: profile } = await createAdminClient()
    .from('profiles').select('stripe_customer_id').eq('id', user.id).maybeSingle();
  if (!profile?.stripe_customer_id) return NextResponse.redirect(`${base}/planos`, 303);

  const session = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${base}/planos`,
  });
  return NextResponse.redirect(session.url, 303);
}
