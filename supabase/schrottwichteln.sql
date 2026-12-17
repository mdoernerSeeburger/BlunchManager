-- Optionales, pro Event aktivierbares Schrottwichteln.
-- Vorhandene Events und Beiträge bleiben erhalten; nur der WeihnachtsBlunch
-- wird fuer die aktuelle Runde aktiviert.
begin;

alter table public.events
  add column if not exists modules text[] not null default '{}';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.events'::regclass
      and conname = 'events_modules_check'
  ) then
    alter table public.events add constraint events_modules_check
      check (modules <@ array['schrottwichteln']::text[]);
  end if;
end;
$$;

update public.events
set modules = array_append(modules, 'schrottwichteln')
where id = 'c436cb4f-4b1f-47a2-944e-b534743d894b'
  and not (modules @> array['schrottwichteln']::text[]);

grant update (modules) on public.events to authenticated;

create table if not exists public.gift_exchange_participants (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  display_name text not null check (length(trim(display_name)) between 1 and 50),
  joined_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

alter table public.gift_exchange_participants enable row level security;
revoke all on public.gift_exchange_participants from public, anon, authenticated;
grant select, insert, delete on public.gift_exchange_participants to authenticated;
grant update (display_name) on public.gift_exchange_participants to authenticated;

drop policy if exists "Participants can read an active gift exchange"
  on public.gift_exchange_participants;
create policy "Participants can read an active gift exchange"
  on public.gift_exchange_participants for select to authenticated
  using ((select public.has_access()) and exists (
    select 1 from public.events e
    where e.id = event_id and e.modules @> array['schrottwichteln']::text[]
  ));

drop policy if exists "Users can join an active gift exchange"
  on public.gift_exchange_participants;
create policy "Users can join an active gift exchange"
  on public.gift_exchange_participants for insert to authenticated
  with check ((select public.has_access()) and user_id = (select auth.uid()) and exists (
    select 1 from public.events e
    where e.id = event_id and e.modules @> array['schrottwichteln']::text[]
  ));

drop policy if exists "Users can update their own gift exchange name"
  on public.gift_exchange_participants;
create policy "Users can update their own gift exchange name"
  on public.gift_exchange_participants for update to authenticated
  using ((select public.has_access()) and user_id = (select auth.uid()) and exists (
    select 1 from public.events e
    where e.id = event_id and e.modules @> array['schrottwichteln']::text[]
  ))
  with check ((select public.has_access()) and user_id = (select auth.uid()) and exists (
    select 1 from public.events e
    where e.id = event_id and e.modules @> array['schrottwichteln']::text[]
  ));

drop policy if exists "Owners and admins can leave an active gift exchange"
  on public.gift_exchange_participants;
create policy "Owners and admins can leave an active gift exchange"
  on public.gift_exchange_participants for delete to authenticated
  using ((select public.has_access())
    and (user_id = (select auth.uid()) or (select public.is_admin()))
    and exists (
      select 1 from public.events e
      where e.id = event_id and e.modules @> array['schrottwichteln']::text[]
    ));

notify pgrst, 'reload schema';
commit;
