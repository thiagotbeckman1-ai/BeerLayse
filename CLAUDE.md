# Beerlyze: guia para o Claude Code

Aplicativo Next.js 14 (App Router, TypeScript, Tailwind) que identifica cervejas por foto com IA, sugere harmonizações, gera um card para compartilhar e guarda um diário.

## Comandos

- `npm run dev`: servidor local em http://localhost:3000
- `npm run typecheck`: checagem de tipos (obrigatória antes de concluir uma tarefa)
- `npm run build`: build de produção

## Arquitetura

- `src/lib/ai/`: `schema.ts` (Zod = contrato do JSON da IA), `prompts.ts`, `provider.ts` (OpenAI ou Gemini via `AI_PROVIDER`).
- `src/app/api/analyze`: exige login, consome cota mensal (`consume_analysis`) e devolve o crédito se a IA falhar.
- `src/app/api/stripe/*`: checkout, portal e webhook. Só o webhook altera `profiles.plan`.
- `src/lib/supabase/`: `client` (navegador), `server` (sessão do usuário, respeita RLS), `admin` (service role, só servidor).
- `supabase/migrations/`: schema, RLS e bucket privado `beer-photos`.
- `src/components/WatermarkGenerator.tsx`: card 1080×1350 exportado com `html-to-image`.

## Convenções

- Interface em português do Brasil; paleta definida em `tailwind.config.ts` (amostrada do logo).
- Nunca importe `lib/supabase/admin` em componente `'use client'`.
- Não grave segredos no código nem em `NEXT_PUBLIC_*` (exceto URL e anon key do Supabase).
- Commits em Conventional Commits, com o trailer `Co-Authored-By: Claude <noreply@anthropic.com>`.
