# Política de segurança

## Como reportar uma vulnerabilidade

Não abra uma issue pública. Fale diretamente com o mantenedor (Thiago Beckman) e descreva o problema, os passos para reproduzir e o impacto.

## Segredos

- Nunca faça commit de `.env`, `.env.local` ou chaves (`SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, chaves de IA).
- Se uma chave vazar, **revogue e gere outra imediatamente** no painel do provedor; apagar o commit não basta, porque o histórico do Git guarda o valor.
- `SUPABASE_SERVICE_ROLE_KEY` ignora as regras de acesso (RLS) e só pode ser usada em código de servidor.
