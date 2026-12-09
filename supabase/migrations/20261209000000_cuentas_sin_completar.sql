-- Para Akãhatã: cuentas creadas que todavía no eligieron organización
-- (ni pidieron sumarse a una, ni pidieron entrar como independientes).
-- Así el equipo puede escribirles para ayudarlas a terminar el registro.
create or replace function public.cuentas_sin_completar()
returns table (id uuid, email text, creado_en timestamptz, confirmada boolean, ultimo_ingreso timestamptz)
language sql stable security definer set search_path = public as $$
  select u.id, u.email::text, u.created_at, u.email_confirmed_at is not null, u.last_sign_in_at
  from auth.users u
  left join perfiles p on p.id = u.id
  where privado.es_revisora()
    and coalesce(p.rol, 'miembro') <> 'revisora'
    and p.organizacion_id is null
    and p.independiente is null
    and not exists (
      select 1 from solicitudes_union s where s.perfil_id = u.id and s.estado = 'pendiente'
    )
  order by u.created_at desc;
$$;
revoke execute on function public.cuentas_sin_completar() from public, anon;
grant execute on function public.cuentas_sin_completar() to authenticated;
