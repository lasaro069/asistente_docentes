-- Cuota móvil compartida por materiales y planeadores. Una fila por docente activo.
create table if not exists public.generation_quota (
  user_id uuid primary key references auth.users(id) on delete cascade,
  requests timestamptz[] not null default '{}',
  expires_at timestamptz not null default now()
);
alter table public.generation_quota enable row level security;
revoke all on public.generation_quota from public, anon, authenticated;
create index if not exists generation_quota_expiry on public.generation_quota (expires_at);

create or replace function public.consume_generation_quota()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  stamps timestamptz[];
  current_time_utc timestamptz;
begin
  if owner_id is null then
    return false;
  end if;

  -- Limpieza limitada. Evitar esperar por contadores de solicitudes concurrentes.
  delete from public.generation_quota where user_id in (
    select user_id from public.generation_quota
    where expires_at <= now() and user_id <> owner_id
    order by expires_at limit 32 for update skip locked
  );

  insert into public.generation_quota(user_id) values (owner_id)
    on conflict (user_id) do nothing;
  select requests into strict stamps from public.generation_quota
    where user_id = owner_id for update;
  current_time_utc := clock_timestamp();
  stamps := array(select stamp from unnest(stamps) as stamp
                  where stamp > current_time_utc - interval '60 seconds');
  if cardinality(stamps) >= 10 then
    return false;
  end if;
  update public.generation_quota
    set requests = array_append(stamps, current_time_utc),
        expires_at = current_time_utc + interval '60 seconds'
    where user_id = owner_id;
  return true;
end;
$$;

revoke all on function public.consume_generation_quota() from public, anon;
grant execute on function public.consume_generation_quota() to authenticated;
