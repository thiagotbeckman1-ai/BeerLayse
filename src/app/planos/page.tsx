import { createClient } from '@/lib/supabase/server';
import { FREE_LIMIT, PRO_LIMIT } from '@/lib/billing';

export const dynamic = 'force-dynamic';

export default async function PlanosPage({ searchParams }: { searchParams: { ok?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const month = `${new Date().toISOString().slice(0, 7)}-01`;

  const [{ data: profile }, { data: usage }] = await Promise.all([
    supabase.from('profiles').select('plan, current_period_end').eq('id', user!.id).maybeSingle(),
    supabase.from('usage').select('analyses').eq('month', month).maybeSingle(),
  ]);

  const isPro = profile?.plan === 'pro';
  const used = usage?.analyses ?? 0;
  const limit = isPro ? PRO_LIMIT : FREE_LIMIT;
  const price = process.env.NEXT_PUBLIC_PRO_PRICE_LABEL ?? 'Mensalidade';

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl font-bold">Seu plano</h1>

      {searchParams.ok && !isPro && (
        <p role="status" className="rounded-xl bg-amber/20 p-4">
          Pagamento recebido. A ativação leva alguns segundos: atualize a página.
        </p>
      )}

      <section className="rounded-2xl bg-white p-5 ring-1 ring-bottle/10">
        <h2 className="font-display text-2xl font-bold">{isPro ? 'Beerlyze Pro' : 'Gratuito'}</h2>
        <p className="mt-1 text-malt/70">
          {used} de {limit} análises usadas neste mês.
          {isPro && profile?.current_period_end &&
            ` Renova em ${new Date(profile.current_period_end).toLocaleDateString('pt-BR')}.`}
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-foam-dim" aria-hidden>
          <div className="h-full bg-amber" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
        </div>

        {isPro ? (
          <form action="/api/stripe/portal" method="post" className="mt-5">
            <button className="rounded-full border border-bottle px-5 py-3 font-medium text-bottle hover:bg-bottle/5">
              Gerenciar assinatura
            </button>
          </form>
        ) : (
          <div className="mt-5 space-y-2">
            <p className="font-medium">{price}: até {PRO_LIMIT} análises por mês e diário ilimitado de fotos.</p>
            <form action="/api/stripe/checkout" method="post">
              <button className="rounded-full bg-amber px-6 py-3 font-semibold text-malt hover:bg-amber-deep hover:text-foam">
                Assinar o Pro
              </button>
            </form>
          </div>
        )}
      </section>
    </div>
  );
}
