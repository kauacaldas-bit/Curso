-- ============================================================
-- Currículo IA — Schema completo do Supabase
-- Execute este arquivo em um projeto Supabase novo (SQL Editor)
-- para recriar toda a estrutura do banco.
-- Idempotente: pode ser executado mais de uma vez com segurança.
-- ============================================================

-- ------------------------------------------------------------
-- 1. Tabelas
-- ------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  ai_credits integer not null default 3,
  pro_access_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Currículo sem título',
  target_role text,
  template_id text not null default 'classico',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null,
  model text not null,
  status text not null default 'success',
  credits_used integer not null default 1,
  input_chars integer,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_user_created_idx
  on public.ai_usage(user_id, created_at desc);

-- ------------------------------------------------------------
-- 2. Funções
-- ------------------------------------------------------------

-- Cria o perfil automaticamente no signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', null))
  on conflict (id) do nothing;
  return new;
end;
$function$;

-- Mantém updated_at atualizado
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

-- Débito atômico de crédito de IA (com lock de linha).
-- Usuários Pro (pro_access_until vigente) não consomem créditos.
create or replace function public.consume_ai_credit()
returns table(allowed boolean, remaining integer)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  uid uuid := auth.uid();
  prof record;
begin
  if uid is null then
    return query select false, 0;
    return;
  end if;

  select * into prof from public.profiles where id = uid for update;

  if prof is null then
    return query select false, 0;
    return;
  end if;

  -- Usuários Pro com acesso vigente não consomem créditos
  if prof.pro_access_until is not null and prof.pro_access_until > now() then
    return query select true, prof.ai_credits;
    return;
  end if;

  if prof.ai_credits <= 0 then
    return query select false, 0;
    return;
  end if;

  update public.profiles set ai_credits = ai_credits - 1 where id = uid;
  return query select true, prof.ai_credits - 1;
end;
$function$;

-- Reembolso de crédito (apenas backend/service_role).
-- Chamado quando a IA falha APÓS o débito.
create or replace function public.refund_ai_credit(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  prof record;
begin
  if target_user_id is null then
    return;
  end if;

  select * into prof from public.profiles where id = target_user_id for update;

  if prof is null then
    return;
  end if;

  -- Pro não consome créditos, então não há o que reembolsar
  if prof.pro_access_until is not null and prof.pro_access_until > now() then
    return;
  end if;

  update public.profiles set ai_credits = ai_credits + 1 where id = target_user_id;
end;
$function$;

-- ------------------------------------------------------------
-- 3. Triggers
-- ------------------------------------------------------------

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists resumes_set_updated_at on public.resumes;
create trigger resumes_set_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- 4. Row Level Security
-- ------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.ai_usage enable row level security;

-- profiles: cada usuário vê e edita apenas o próprio perfil
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id);

-- resumes: CRUD apenas dos próprios currículos
drop policy if exists resumes_select_own on public.resumes;
create policy resumes_select_own on public.resumes
  for select using (auth.uid() = user_id);

drop policy if exists resumes_insert_own on public.resumes;
create policy resumes_insert_own on public.resumes
  for insert with check (auth.uid() = user_id);

drop policy if exists resumes_update_own on public.resumes;
create policy resumes_update_own on public.resumes
  for update using (auth.uid() = user_id);

drop policy if exists resumes_delete_own on public.resumes;
create policy resumes_delete_own on public.resumes
  for delete using (auth.uid() = user_id);

-- ai_usage: usuário lê apenas o próprio histórico.
-- Escrita SOMENTE via service_role (backend) — sem policy de INSERT.
drop policy if exists ai_usage_select_own on public.ai_usage;
create policy ai_usage_select_own on public.ai_usage
  for select using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 5. Menor privilégio (grants)
-- ------------------------------------------------------------

-- consume_ai_credit: apenas usuários autenticados e o backend
revoke all on function public.consume_ai_credit() from public;
revoke all on function public.consume_ai_credit() from anon;
grant execute on function public.consume_ai_credit() to authenticated;
grant execute on function public.consume_ai_credit() to service_role;

-- refund_ai_credit: APENAS o backend (service_role)
revoke all on function public.refund_ai_credit(uuid) from public;
revoke all on function public.refund_ai_credit(uuid) from anon;
revoke all on function public.refund_ai_credit(uuid) from authenticated;
grant execute on function public.refund_ai_credit(uuid) to service_role;

-- ai_usage: authenticated somente SELECT (protegido por RLS)
revoke all on table public.ai_usage from anon;
revoke insert, update, delete, truncate, references, trigger
  on table public.ai_usage from authenticated;
