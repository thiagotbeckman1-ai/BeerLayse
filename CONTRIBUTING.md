# Guia de contribuição

## Ambiente

```bash
nvm use            # Node 20 (.nvmrc)
npm install
cp .env.example .env.local
npm run dev
```

Antes de abrir um PR, rode `npm run typecheck` e `npm run build`.

## Fluxo de trabalho

1. Crie uma branch a partir da `main`: `feat/nome-curto`, `fix/nome-curto`, `docs/...`, `chore/...`.
2. Faça commits pequenos, seguindo o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat(ai): ...`, `fix(billing): ...`, `docs: ...`.
3. Abra um Pull Request preenchendo o modelo. A CI (tipos e build) precisa passar.
4. Mudanças em `supabase/migrations` entram em um **novo arquivo** numerado; nunca edite uma migração já aplicada.

## Regras do projeto

- Toda tabela nova precisa de RLS ligada e policies explícitas.
- Chamadas de IA e cobrança acontecem só no servidor (`src/app/api`).
- Textos da interface em português do Brasil; código e nomes de variáveis em inglês.

## Commits com ajuda do Claude Code

Quando o Claude Code participar de uma mudança, mantenha o trailer no fim da mensagem do commit:

```
Co-Authored-By: Claude <noreply@anthropic.com>
```

Quem revisa continua responsável por ler e validar o que foi gerado.
