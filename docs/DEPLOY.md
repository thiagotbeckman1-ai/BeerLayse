# Deploy (Vercel)

Pré-requisito: Supabase e Stripe configurados como em [SETUP.md](SETUP.md).

1. Em vercel.com → **Add New → Project**, importe `thiagotbeckman1-ai/BeerLayse`. O framework (Next.js) é detectado sozinho.
2. Em **Environment Variables**, cadastre todas as chaves do `.env.example`, com os valores de produção:
   - `NEXT_PUBLIC_APP_URL` = o domínio final (ex.: `https://beerlyze.vercel.app`), sem barra no fim.
   - `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` e as chaves de IA **nunca** com prefixo `NEXT_PUBLIC_`.
3. Faça o deploy e anote o domínio.
4. **Supabase** → Authentication → URL Configuration: *Site URL* = domínio; adicione `https://SEU-DOMINIO/auth/callback` em *Redirect URLs*.
5. **Stripe** (modo live) → Developers → Webhooks: endpoint `https://SEU-DOMINIO/api/stripe/webhook` com os eventos `customer.subscription.created`, `.updated` e `.deleted`. Copie o novo *signing secret* para `STRIPE_WEBHOOK_SECRET` na Vercel e faça um redeploy.
6. Teste no celular: login por link, análise de uma foto, salvar no diário, assinatura com um cartão de teste (no modo test do Stripe) antes de virar para live.

Observações:
- A Vercel já entrega HTTPS, que a câmera do celular exige.
- Cobrança real exige o plano Vercel Pro (o Hobby é só para uso não comercial).
