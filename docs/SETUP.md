# Configuração de Supabase e Stripe


**Supabase**
1. Crie um projeto e rode `supabase/migrations/0001_init.sql` no SQL Editor (tabelas, RLS, cota e bucket privado `beer-photos`).
2. Authentication → URL Configuration: defina o *Site URL* e adicione `https://SEU-DOMINIO/auth/callback` (e `http://localhost:3000/auth/callback`) em *Redirect URLs*.
3. Em produção, configure um SMTP próprio (o envio padrão do Supabase é bastante limitado para magic links).
4. Copie URL, anon key e service role key para o `.env.local` / Vercel.

**Stripe**
1. Crie um produto com preço recorrente mensal e copie o `price_...` para `STRIPE_PRICE_ID`.
2. Ative o Customer Portal (Settings → Billing → Customer portal).
3. Webhook: endpoint `https://SEU-DOMINIO/api/stripe/webhook`, eventos `customer.subscription.created`, `.updated` e `.deleted`; copie o *signing secret* para `STRIPE_WEBHOOK_SECRET`.
4. Local: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

**Como funciona**
- O middleware exige login em tudo, exceto `/login`, `/auth/*` e `/api/*` (cada API faz a própria checagem).
- `/api/analyze` consome 1 crédito mensal antes de chamar a IA e devolve o crédito se a IA falhar. Limites em `FREE_MONTHLY_ANALYSES` e `PRO_MONTHLY_ANALYSES`.
- O plano (`free`/`pro`) só é alterado pelo webhook do Stripe; o usuário não consegue editá-lo (RLS sem policy de update).
- Fotos ficam em bucket privado, pasta = id do usuário, e são exibidas por URL assinada de 1 h.
- Cobrança real exige Vercel Pro (o plano Hobby é só para uso não comercial).


## App mobile

O app entra por código de 6 dígitos. Inclua `{{ .Token }}` no template *Magic Link* do Supabase (veja [mobile/README.md](../mobile/README.md#login-por-código)).
