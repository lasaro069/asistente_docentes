-- Habilitar grados de Educación Inicial y Preescolar (-2: Prejardín, -1: Jardín, 0: Transición)
-- y agregar el tipo de recurso 'seguimiento' (Documento 25 MEN).
do $$
declare
  c_name text;
begin
  -- 1. Ampliar default_grade en public.profiles (-2 a 5)
  for c_name in
    select c.conname
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
     where n.nspname = 'public'
       and t.relname = 'profiles'
       and c.contype = 'c'
       and pg_get_constraintdef(c.oid) ilike '%default_grade%'
  loop
    execute format('alter table public.profiles drop constraint %I', c_name);
  end loop;

  alter table public.profiles
    add constraint profiles_default_grade_check
    check (default_grade between -2 and 5);

  -- 2. Ampliar grade en public.pedagogical_resources (-2 a 5)
  for c_name in
    select c.conname
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
     where n.nspname = 'public'
       and t.relname = 'pedagogical_resources'
       and c.contype = 'c'
       and pg_get_constraintdef(c.oid) ilike '%grade%'
  loop
    execute format('alter table public.pedagogical_resources drop constraint %I', c_name);
  end loop;

  alter table public.pedagogical_resources
    add constraint pedagogical_resources_grade_check
    check (grade between -2 and 5);

  -- 3. Ampliar resource_type en public.pedagogical_resources para incluir 'seguimiento'
  for c_name in
    select c.conname
      from pg_constraint c
      join pg_class t on t.oid = c.conrelid
      join pg_namespace n on n.oid = t.relnamespace
     where n.nspname = 'public'
       and t.relname = 'pedagogical_resources'
       and c.contype = 'c'
       and pg_get_constraintdef(c.oid) ilike '%resource_type%'
  loop
    execute format('alter table public.pedagogical_resources drop constraint %I', c_name);
  end loop;

  alter table public.pedagogical_resources
    add constraint pedagogical_resources_resource_type_check
    check (
      resource_type in (
        'planeacion',
        'taller',
        'rubrica',
        'seguimiento',
        'dua',
        'planeador_diario',
        'planeador_semanal',
        'planeador_mensual',
        'planeador_anual'
      )
    );
end $$;
