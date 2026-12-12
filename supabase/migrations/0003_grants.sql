-- Projetos novos do Supabase não concedem acesso automático às tabelas do schema public.
-- O RLS continua decidindo QUAIS linhas cada pessoa vê; os GRANTs abaixo liberam o acesso à tabela.

-- usuário logado (navegador): lê o próprio perfil e uso; gerencia o próprio diário
grant select on public.profiles to authenticated;
grant select on public.usage to authenticated;
grant select, insert, delete on public.diary_entries to authenticated;

-- servidor (service role): plano, cliente do Stripe e cota
grant select, insert, update, delete on public.profiles, public.usage, public.diary_entries to service_role;

-- ninguém de fora apaga tabelas inteiras nem cria triggers (TRUNCATE ignora o RLS)
revoke truncate, trigger, references on public.profiles, public.usage, public.diary_entries from anon, authenticated;
