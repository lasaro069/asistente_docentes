-- Ampliar los tipos de recurso permitidos en pedagogical_resources para incluir planeadores curriculares
do $$
declare
  constraint_name text;
begin
  select c.conname
    into constraint_name
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
   where n.nspname = 'public'
     and t.relname = 'pedagogical_resources'
     and c.contype = 'c'
     and pg_get_constraintdef(c.oid) ilike '%resource_type%';

  if constraint_name is not null then
    execute format('alter table public.pedagogical_resources drop constraint %I', constraint_name);
  end if;

  alter table public.pedagogical_resources
    add constraint pedagogical_resources_resource_type_check
    check (
      resource_type in (
        'planeacion',
        'taller',
        'rubrica',
        'dua',
        'planeador_diario',
        'planeador_semanal',
        'planeador_mensual',
        'planeador_anual'
      )
    );
end $$;
