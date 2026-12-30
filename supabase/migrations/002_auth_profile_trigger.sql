-- Crea automáticamente el perfil cuando se registra un usuario en auth.users.
-- Sin esta fila, los inserts en pedagogical_resources fallan por la clave foránea.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    split_part(coalesce(new.email, 'docente'), '@', 1)
  );
  if char_length(v_name) < 2 then
    v_name := 'Docente';
  end if;

  insert into public.profiles (id, full_name)
  values (new.id, left(v_name, 150))
  on conflict (id) do nothing;

  return new;
end;
$$;

-- La función solo debe ejecutarla el trigger, no los clientes de la API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Perfiles para usuarios que ya existían antes del trigger
insert into public.profiles (id, full_name)
select u.id, left(coalesce(nullif(split_part(coalesce(u.email, ''), '@', 1), ''), 'Docente'), 150)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
  and char_length(coalesce(nullif(split_part(coalesce(u.email, ''), '@', 1), ''), 'Docente')) >= 2;
