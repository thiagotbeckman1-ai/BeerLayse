-- Beerlyze: perfis, diário, uso mensal e fotos privadas.
-- Rode no SQL Editor do Supabase (ou via supabase db push).

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  stripe_customer_id text unique,
  subscription_status text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  image_path text not null,
  analysis jsonb not null,
  rating smallint not null default 0 check (rating between 0 and 5),
  review text not null default '' check (char_length(review) <= 180),
  created_at timestamptz not null default now()
);
create index diary_entries_user_created on public.diary_entries (user_id, created_at desc);

create table public.usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  month date not null,
  analyses int not null default 0,
  primary key (user_id, month)
);

-- cria o perfil automaticamente no cadastro
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- cota mensal: incrementa de forma atômica e informa se ainda havia saldo
create function public.consume_analysis(p_user uuid, p_limit int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare m date := date_trunc('month', now())::date; n int;
begin
  insert into public.usage (user_id, month, analyses) values (p_user, m, 0) on conflict do nothing;
  update public.usage set analyses = analyses + 1
    where user_id = p_user and month = m and analyses < p_limit returning analyses into n;
  return n is not null;
end $$;

-- devolve o crédito quando a IA falha
create function public.refund_analysis(p_user uuid) returns void
language sql security definer set search_path = '' as $$
  update public.usage set analyses = greatest(analyses - 1, 0)
  where user_id = p_user and month = date_trunc('month', now())::date;
$$;

-- só o servidor (service_role) chama estas funções
revoke all on function public.consume_analysis(uuid, int) from public, anon, authenticated;
revoke all on function public.refund_analysis(uuid) from public, anon, authenticated;
grant execute on function public.consume_analysis(uuid, int) to service_role;
grant execute on function public.refund_analysis(uuid) to service_role;

-- RLS: cada pessoa só enxerga o que é dela; ninguém altera o próprio plano
alter table public.profiles enable row level security;
alter table public.diary_entries enable row level security;
alter table public.usage enable row level security;

create policy "perfil: ler o próprio" on public.profiles for select using (auth.uid() = id);
create policy "diário: tudo no próprio" on public.diary_entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "uso: ler o próprio" on public.usage for select using (auth.uid() = user_id);

-- bucket privado de fotos (2 MB por arquivo, só imagens), pasta = id do usuário
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('beer-photos', 'beer-photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "fotos: ler as próprias" on storage.objects for select to authenticated
  using (bucket_id = 'beer-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: enviar nas próprias" on storage.objects for insert to authenticated
  with check (bucket_id = 'beer-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "fotos: apagar as próprias" on storage.objects for delete to authenticated
  using (bucket_id = 'beer-photos' and (storage.foldername(name))[1] = auth.uid()::text);
