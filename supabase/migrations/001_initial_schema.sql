-- Esquema inicial: Asistente PedagÃ³gico para Docentes de Primaria
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 150),
  institution text,
  default_grade smallint check (default_grade between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pedagogical_resources (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  resource_type text not null
    check (resource_type in ('planeacion', 'taller', 'rubrica', 'dua')),
  grade smallint not null check (grade between 1 and 5),
  area text not null,
  topic text not null check (char_length(topic) between 3 and 200),
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pedagogical_resources_profile
  on public.pedagogical_resources (profile_id, created_at desc);
create index if not exists idx_pedagogical_resources_grade_area
  on public.pedagogical_resources (grade, area);
create index if not exists idx_pedagogical_resources_type
  on public.pedagogical_resources (resource_type);
create index if not exists idx_pedagogical_resources_content
  on public.pedagogical_resources using gin (content);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql set search_path = '';

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_resources_updated_at on public.pedagogical_resources;
create trigger trg_resources_updated_at
  before update on public.pedagogical_resources
  for each row execute function public.set_updated_at();

-- Seguridad a nivel de fila: cada docente accede solo a sus datos
alter table public.profiles enable row level security;
alter table public.pedagogical_resources enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using ((select auth.uid()) = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check ((select auth.uid()) = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "resources_select_own" on public.pedagogical_resources;
create policy "resources_select_own" on public.pedagogical_resources
  for select using ((select auth.uid()) = profile_id);
drop policy if exists "resources_insert_own" on public.pedagogical_resources;
create policy "resources_insert_own" on public.pedagogical_resources
  for insert with check ((select auth.uid()) = profile_id);
drop policy if exists "resources_update_own" on public.pedagogical_resources;
create policy "resources_update_own" on public.pedagogical_resources
  for update using ((select auth.uid()) = profile_id) with check ((select auth.uid()) = profile_id);
drop policy if exists "resources_delete_own" on public.pedagogical_resources;
create policy "resources_delete_own" on public.pedagogical_resources
  for delete using ((select auth.uid()) = profile_id);
