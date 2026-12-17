-- Bestehende und neue Events erhalten vier Stunden als Standard.
begin;

alter table public.events
  add column if not exists duration_hours integer not null default 4
  check (duration_hours > 0);

grant update (duration_hours) on public.events to authenticated;

notify pgrst, 'reload schema';
commit;
