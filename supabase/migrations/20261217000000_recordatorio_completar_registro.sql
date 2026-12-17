-- Recordatorio por correo para quienes crearon su cuenta pero no terminaron el registro
-- (no eligieron organización, ni pidieron sumarse a una, ni pidieron entrar como independientes).
-- Lo manda la función recordar-registro una vez por día. Como mucho dos correos por persona:
-- el primero a partir del día siguiente de crear la cuenta y el segundo una semana después.

alter table public.perfiles add column if not exists recordatorios_registro smallint not null default 0;
alter table public.perfiles add column if not exists ultimo_recordatorio timestamptz;

create or replace function public.cuentas_para_recordar()
returns table (id uuid, email text, numero int)
language sql stable security definer set search_path = public as $$
  select u.id, u.email::text, p.recordatorios_registro + 1
  from auth.users u
  join perfiles p on p.id = u.id
  where u.email_confirmed_at is not null
    and u.email is not null
    and p.rol <> 'revisora'
    and p.organizacion_id is null
    and p.independiente is null
    and not exists (
      select 1 from solicitudes_union s where s.perfil_id = u.id and s.estado = 'pendiente'
    )
    and (
      (p.recordatorios_registro = 0 and u.created_at < now() - interval '1 day')
      or (p.recordatorios_registro = 1 and p.ultimo_recordatorio < now() - interval '6 days')
    )
  order by u.created_at;
$$;
-- Solo la función del servidor (service_role) la puede usar: devuelve correos.
revoke execute on function public.cuentas_para_recordar() from public, anon, authenticated;
grant execute on function public.cuentas_para_recordar() to service_role;

-- Todos los días a las 13:00 UTC (10:00 en Buenos Aires). Usa la misma clave que el recolector.
select cron.unschedule('recordar-registro') where exists (select 1 from cron.job where jobname = 'recordar-registro');
select cron.schedule(
  'recordar-registro',
  '0 13 * * *',
  $cron$
  select net.http_post(
    url := 'https://ttdkjdgqhwvvxdfpqsfm.supabase.co/functions/v1/recordar-registro',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select substring(command from 'Bearer (eyJ[A-Za-z0-9._-]+)') from cron.job where jobname = 'recolectar-radar'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $cron$
);
