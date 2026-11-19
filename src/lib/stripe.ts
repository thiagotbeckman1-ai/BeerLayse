import Stripe from 'stripe';

let client: Stripe | null = null;

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY não configurada.');
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}
