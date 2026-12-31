-- Ejecutar con psql -X en una base PostgreSQL vacía y aislada. No usar en Supabase.
\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create schema auth;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
insert into auth.users values ('00000000-0000-4000-8000-000000000001','a@example.invalid','{}'),
 ('00000000-0000-4000-8000-000000000002','ana@example.invalid','{}');
\ir ../migrations/001_initial_schema.sql
\ir ../migrations/002_auth_profile_trigger.sql
\ir ../migrations/003_add_planner_resource_types.sql
\ir ../migrations/004_add_preschool_support.sql
update public.profiles set full_name='Conservar';
\ir ../migrations/005_backfill_missing_profiles.sql
\ir ../migrations/005_backfill_missing_profiles.sql
\ir ../migrations/006_generation_quota.sql
\ir ../migrations/006_generation_quota.sql
do $$ begin
 if (select count(*) from public.profiles) <> 2 or
    (select count(*) from public.profiles where full_name in ('Conservar','Docente')) <> 2 or
    not exists(select 1 from public.profiles where full_name='Conservar')
 then raise exception 'perfiles'; end if;
end $$;
grant usage on schema auth to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.pedagogical_resources to authenticated;
set local role authenticated;
set local test.uid='00000000-0000-4000-8000-000000000001';
do $$ begin
 if (select count(*) from public.profiles) <> 1 then raise exception 'rls'; end if;
 insert into public.pedagogical_resources(profile_id, resource_type, grade, area, topic, content, updated_at)
 values(auth.uid(), 'seguimiento', 0, 'El juego', 'Colores', '{}', '2026-01-01 10:00:00+00');
 update public.pedagogical_resources set topic='Colores nuevos' where updated_at='2026-01-01 10:00:00+00';
 if not found then raise exception 'primera escritura'; end if;
 update public.pedagogical_resources set topic='Copia antigua' where updated_at='2026-01-01 10:00:00+00';
 if found then raise exception 'conflicto'; end if;
 for i in 1..10 loop
   if not public.consume_generation_quota() then raise exception 'prematuro'; end if;
 end loop;
 if public.consume_generation_quota() then raise exception 'exceso'; end if;
end $$;
set local test.uid='00000000-0000-4000-8000-000000000002';
do $$ begin
 if exists(select 1 from public.pedagogical_resources) then raise exception 'rls recursos'; end if;
 if not public.consume_generation_quota() then raise exception 'independencia'; end if;
end $$;
reset role;
update public.generation_quota set expires_at=now()-interval '1 minute',requests=array[now()-interval '2 minutes'];
do $$ begin
 if not public.consume_generation_quota() then raise exception 'expiracion'; end if;
 if (select count(*) from public.generation_quota) <> 1 then raise exception 'limpieza'; end if;
end $$;
select 'REGRESION_SQL_OK' as resultado;
rollback;
