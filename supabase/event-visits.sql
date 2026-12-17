-- Event-Aufrufe werden pro Browser-Konto und Event einmal gespeichert.
begin;

create table if not exists public.event_visits (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  visited_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

alter table public.event_visits enable row level security;
revoke all on public.event_visits from public, anon, authenticated;
grant select, insert on public.event_visits to authenticated;

create or replace function public.event_is_open(target_event uuid)
returns boolean language sql stable set search_path = ''
as $$
  select (select public.is_admin()) or exists (
    select 1 from public.events e
    where e.id = target_event
      and e.date >= (now() at time zone 'Europe/Berlin')::date
  );
$$;

revoke all on function public.event_is_open(uuid) from public, anon, authenticated;
grant execute on function public.event_is_open(uuid) to authenticated;

drop policy if exists "Board members can read event visits" on public.event_visits;
create policy "Board members can read event visits" on public.event_visits
  for select to authenticated using ((select public.has_access()) and (
    user_id = (select auth.uid()) or public.event_is_open(event_id)
  ));

drop policy if exists "Users can record their own event visits" on public.event_visits;
create policy "Users can record their own event visits" on public.event_visits
  for insert to authenticated
  with check ((select public.has_access()) and user_id = (select auth.uid())
    and public.event_is_open(event_id));

drop policy if exists "Only open events are accessible" on public.contributions;
create policy "Only open events are accessible" on public.contributions
  as restrictive for all to authenticated
  using (public.event_is_open(event_id))
  with check (public.event_is_open(event_id));

drop policy if exists "Only open events are accessible" on public.gift_exchange_participants;
create policy "Only open events are accessible" on public.gift_exchange_participants
  as restrictive for all to authenticated
  using (public.event_is_open(event_id))
  with check (public.event_is_open(event_id));

create or replace function public.visit_event(target_event uuid)
returns table (user_id uuid, display_name text)
language plpgsql set search_path = ''
as $$
begin
  insert into public.event_visits (event_id, user_id)
  values (target_event, auth.uid())
  on conflict on constraint event_visits_pkey do nothing;

  return query
    select p.user_id, p.display_name
    from public.event_visits v
    join public.profiles p on p.user_id = v.user_id
    where v.event_id = target_event
    order by p.display_name, p.user_id;
end;
$$;

revoke all on function public.visit_event(uuid) from public, anon, authenticated;
grant execute on function public.visit_event(uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
