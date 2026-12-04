<div align="center">
  <img src="public/logo.png" alt="Beerlyze" width="140">
  <h1>Beerlyze</h1>
  <p>Fotografe uma cerveja e receba ficha técnica, harmonização e um card para compartilhar.</p>
</div>

> Repositório privado. Código proprietário (veja [LICENSE](LICENSE)).

## O que faz

- **Reconhecimento por foto:** câmera ou galeria, com identificação do rótulo por IA (OpenAI GPT-4o ou Google Gemini).
- **Ficha técnica:** estilo, ABV, IBU, país, notas de degustação, nota geral e radar de perfil sensorial.
- **Harmonização:** pratos, petiscos, queijos e sobremesas, cada um com a explicação.
- **Card para compartilhar:** PNG 1080×1350 com foto, marca d'água, nota e review.
- **Diário cervejeiro:** fotos em bucket privado do Supabase, com login por link no e-mail.
- **Assinatura:** plano Pro mensal via Stripe, com cota mensal de análises.

## Plataformas

- **Web:** Next.js (esta pasta raiz).
- **iOS e Android:** app Expo em [`mobile/`](mobile/README.md), usando o mesmo backend.

## Stack

Web: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Lucide · Zod · Supabase (Auth, Postgres, Storage) · Stripe · `html-to-image`
Mobile: Expo (React Native) · expo-router · react-native-svg · react-native-view-shot

## Começando

```bash
nvm use                       # Node 22
npm install
cp .env.example .env.local    # preencha as chaves
npm run dev                   # http://localhost:3000
```

Configuração de Supabase e Stripe: [docs/SETUP.md](docs/SETUP.md).
A câmera no celular exige HTTPS (use um túnel ou faça deploy).

## Scripts

| Comando | Para quê |
|---|---|
| `npm run dev` | servidor local |
| `npm run typecheck` | checagem de tipos |
| `npm run build` | build de produção |

## Estrutura

```
src/
├── app/            páginas e rotas de API (analyze, stripe, auth)
├── components/     UI (BeerCard, PairingSection, WatermarkGenerator...)
├── lib/ai/         schema Zod, prompts e provedores de IA
├── lib/supabase/   clientes de navegador, servidor e admin
└── middleware.ts   exige login e renova a sessão
mobile/               app iOS e Android (Expo)
supabase/migrations/  schema, RLS e bucket privado
docs/                 guias de configuração
```

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Vulnerabilidades: [SECURITY.md](SECURITY.md).
Há também o [CLAUDE.md](CLAUDE.md), com o contexto do projeto para o Claude Code.
