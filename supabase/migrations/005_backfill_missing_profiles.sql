-- Reparar perfiles omitidos por 002 sin modificar datos ya existentes.
insert into public.profiles (id, full_name)
select id, case when char_length(candidate) < 2 then 'Docente'
                else left(candidate, 150) end
from (
  select id, coalesce(nullif(trim(raw_user_meta_data ->> 'full_name'), ''),
                      split_part(coalesce(email, 'docente'), '@', 1)) as candidate
  from auth.users
) as missing
where not exists (select 1 from public.profiles p where p.id = missing.id)
on conflict (id) do nothing;
