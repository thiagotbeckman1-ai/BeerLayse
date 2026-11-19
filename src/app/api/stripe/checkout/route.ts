import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const { data: { user } } = await createClient().auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', req.url), 303);

  const admin = createAdminClient();
  const stripe = getStripe();
  const base = process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin;

  const { data: profile } = await admin.from('profiles').select('plan, stripe_customer_id').eq('id', user.id).maybeSingle();
  if (profile?.plan === 'pro') return NextResponse.redirect(`${base}/planos`, 303);

  let customerId = profile?.stripe_customer_id as string | null | undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
    customerId = customer.id;
    await admin.from('profiles').update({ stripe_customer_id: customerId }).eq('id', user.id);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
    subscription_data: { metadata: { user_id: user.id } },
    allow_promotion_codes: true,
    success_url: `${base}/planos?ok=1`,
    cancel_url: `${base}/planos`,
  });
  return NextResponse.redirect(session.url!, 303);
}
