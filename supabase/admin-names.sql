-- Erste Namenswahl durch den Nutzer; spaetere Namensaenderungen nur durch Admins.
-- Vorhandene Anzeigenamen werden uebernommen und bei Adminaenderungen synchron gehalten.
begin;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(trim(display_name)) between 1 and 50),
  created_at timestamptz not null default now()
);

insert into public.profiles (user_id, display_name)
select distinct on (names.user_id) names.user_id, names.display_name
from (
  select user_id, display_name, created_at as changed_at from public.contributions
  union all
  select user_id, display_name, joined_at as changed_at from public.gift_exchange_participants
) names
order by names.user_id, names.changed_at desc
on conflict (user_id) do nothing;

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "Board members can read profiles" on public.profiles;
create policy "Board members can read profiles" on public.profiles
  for select to authenticated using ((select public.has_access()));

drop policy if exists "Users create their own initial profile" on public.profiles;
create policy "Users create their own initial profile" on public.profiles
  for insert to authenticated
  with check ((select public.has_access()) and (
    user_id = (select auth.uid()) or (select public.is_admin())
  ));

drop policy if exists "Only admins can rename profiles" on public.profiles;
create policy "Only admins can rename profiles" on public.profiles
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create or replace function public.set_record_display_name()
returns trigger language plpgsql set search_path = ''
as $$
begin
  select p.display_name into new.display_name
  from public.profiles p where p.user_id = new.user_id;
  if new.display_name is null then
    raise exception 'Bitte zuerst einen Namen für dein Konto festlegen.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

create or replace function public.sync_profile_display_name()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.contributions set display_name = new.display_name where user_id = new.user_id;
  update public.gift_exchange_participants set display_name = new.display_name where user_id = new.user_id;
  return new;
end;
$$;

revoke all on function public.set_record_display_name(), public.sync_profile_display_name()
  from public, anon, authenticated;

drop trigger if exists set_contribution_display_name on public.contributions;
create trigger set_contribution_display_name
  before insert or update of display_name on public.contributions
  for each row execute function public.set_record_display_name();

drop trigger if exists set_gift_exchange_display_name on public.gift_exchange_participants;
create trigger set_gift_exchange_display_name
  before insert or update of display_name on public.gift_exchange_participants
  for each row execute function public.set_record_display_name();

drop trigger if exists sync_profile_display_name on public.profiles;
create trigger sync_profile_display_name
  after update of display_name on public.profiles
  for each row when (old.display_name is distinct from new.display_name)
  execute function public.sync_profile_display_name();

revoke insert on public.contributions from authenticated;
grant insert (event_id, user_id, category, title, quantity, note, icon)
  on public.contributions to authenticated;
revoke update (display_name) on public.contributions from authenticated;

revoke insert on public.gift_exchange_participants from authenticated;
grant insert (event_id, user_id) on public.gift_exchange_participants to authenticated;
revoke update (display_name) on public.gift_exchange_participants from authenticated;
drop policy if exists "Users can update their own gift exchange name"
  on public.gift_exchange_participants;

notify pgrst, 'reload schema';
commit;
