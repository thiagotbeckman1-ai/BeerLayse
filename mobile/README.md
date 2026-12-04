# Beerlyze Mobile (iOS e Android)

App nativo em **Expo (React Native + TypeScript)**. Usa o mesmo backend do site: a rota `/api/analyze` (IA, cota mensal), `/api/me` (plano e uso) e o Supabase (login, diário e fotos).

## Requisitos

- Node 22.13 ou mais novo (`nvm use` na raiz do repositório)
- Backend web publicado (ou rodando na sua rede) e projeto Supabase já configurado ([docs/SETUP.md](../docs/SETUP.md))

## Rodando

```bash
cd mobile
npm install
npx expo install --fix        # alinha as versões dos pacotes ao Expo SDK 58
cp .env.example .env          # preencha as 3 variáveis
npx expo start
```

As dependências do `package.json` marcadas com `*` são as que o Expo controla: o `expo install --fix` troca cada uma pela versão compatível com o SDK e grava no arquivo. Faça commit do `package.json` e do `package-lock.json` depois disso.

Em aparelho físico, `EXPO_PUBLIC_API_URL` não pode ser `localhost`: use o endereço publicado do site ou o IP da sua máquina na rede.
O Expo Go do SDK 58 pode demorar a chegar às lojas; se não abrir o app, gere um *development build*: `npx eas build --profile development --platform ios|android`.

## Login por código

O app entra com um **código de 6 dígitos** enviado por e-mail, porque o link mágico do site não abre o app com confiabilidade. No Supabase, em *Authentication → Email Templates → Magic Link*, inclua o código no corpo do e-mail, mantendo o link para o site:

```html
<p>Seu código de acesso: <b>{{ .Token }}</b></p>
<p>Ou, no navegador, <a href="{{ .ConfirmationURL }}">toque aqui</a>.</p>
```

## Como se conecta ao backend

- O app envia `Authorization: Bearer <access_token>` (JWT do Supabase). A API valida o token no Supabase (`src/lib/supabase/request-user.ts`, no site).
- Diário e fotos usam o Supabase direto, com as mesmas regras de acesso (RLS) do site.
- Só a **anon key** vai no app. Nunca coloque a `SERVICE_ROLE_KEY` aqui.
- `src/lib/types.ts` espelha o tipo `BeerAnalysis` do site; se o contrato da IA mudar, atualize os dois.

## Publicação nas lojas

1. Troque o identificador em `app.json` (`ios.bundleIdentifier` e `android.package`, hoje `br.com.beerlyze.app`) pelo seu, **antes** do primeiro build: depois de publicado, ele não muda.
2. Contas necessárias: Apple Developer Program e Google Play Console (ambos pagos).
3. `npx eas build --profile production --platform all` e depois `npx eas submit`.
4. Substitua `assets/icon.png` (hoje o logo em 1024 px) se tiver uma arte final.

### Decisão pendente: cobrança no app

O app **não oferece assinatura**: a aba Conta só mostra plano e uso. As lojas costumam exigir compra dentro do app (Apple In-App Purchase e Google Play Billing) para assinaturas de serviços digitais, e restringem links para pagar fora. Confira as regras vigentes antes de enviar. O caminho usual é RevenueCat, que sincroniza com o plano `pro` no Supabase; isso exige um webhook novo e fica para uma próxima etapa.
