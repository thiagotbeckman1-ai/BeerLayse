import { NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

const HANDLED = new Set([
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
]);

export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature');
  const raw = await req.text(); // corpo bruto: obrigatório para validar a assinatura

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature ?? '', process.env.STRIPE_WEBHOOK_SECRET ?? '');
  } catch {
    return NextResponse.json({ error: 'Assinatura inválida.' }, { status: 400 });
  }
  if (!HANDLED.has(event.type)) return NextResponse.json({ received: true });

  // O Stripe não garante a ordem dos eventos: busca o estado atual da assinatura
  // para que um evento antigo, entregue com atraso, não sobrescreva um mais novo.
  const eventSub = event.data.object as Stripe.Subscription;
  let sub: Stripe.Subscription;
  try {
    sub = await getStripe().subscriptions.retrieve(eventSub.id);
  } catch {
    return NextResponse.json({ error: 'Falha ao consultar a assinatura.' }, { status: 500 });
  }
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  // versões novas da API do Stripe movem o fim do período para dentro do item
  const periodEnd =
    (sub as unknown as { current_period_end?: number }).current_period_end ??
    (sub.items.data[0] as unknown as { current_period_end?: number } | undefined)?.current_period_end;

  const patch = {
    plan: ['active', 'trialing'].includes(sub.status) ? 'pro' : 'free',
    subscription_status: sub.status,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    stripe_customer_id: customerId,
  };

  const admin = createAdminClient();
  const userId = sub.metadata?.user_id;
  const query = admin.from('profiles').update(patch);
  const { error } = await (userId ? query.eq('id', userId) : query.eq('stripe_customer_id', customerId));

  // 500 faz o Stripe reenviar o evento
  if (error) return NextResponse.json({ error: 'Falha ao atualizar o plano.' }, { status: 500 });
  return NextResponse.json({ received: true });
}
