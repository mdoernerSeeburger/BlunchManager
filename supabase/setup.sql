-- Einmal im SQL Editor des eigenen Supabase-Projekts ausführen.
begin;

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table public.board_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now()
);

create table public.invitations (
  id integer primary key check (id = 1),
  token text not null unique default
    (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 2 and 80),
  date date not null,
  time time,
  location text not null default 'Ort folgt' check (length(trim(location)) between 1 and 100),
  description text not null default '' check (length(description) <= 500),
  theme text not null check (theme in ('winter', 'summer', 'festive', 'grill', 'pizza', 'pool')),
  occasion text not null check (length(trim(occasion)) between 1 and 40),
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  display_name text not null check (length(trim(display_name)) between 1 and 50),
  category text not null check (category in ('Süß', 'Salzig', 'Getränke')),
  title text not null check (length(trim(title)) between 1 and 80),
  quantity text not null check (length(trim(quantity)) between 1 and 40),
  note text not null default '' check (length(note) <= 140),
  created_at timestamptz not null default now()
);
create index on public.contributions (event_id);
create index on public.contributions (user_id);

create function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins a join auth.users u on a.user_id = u.id
    where a.user_id = (select auth.uid()) and not coalesce(u.is_anonymous, false)
  );
$$;

create function public.has_access()
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.board_access where user_id = (select auth.uid())
  );
$$;

create function public.join_board(invite text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.invitations where token = invite
  ) then
    raise exception 'Einladungslink ungültig. Bitte einen aktuellen Link vom Orga-Team anfordern.'
      using errcode = '42501';
  end if;
  insert into public.board_access (user_id) values (auth.uid()) on conflict do nothing;
end;
$$;

alter table public.admins enable row level security;
alter table public.board_access enable row level security;
alter table public.invitations enable row level security;
alter table public.events enable row level security;
alter table public.contributions enable row level security;

revoke all on public.admins, public.board_access, public.invitations, public.events,
  public.contributions from public, anon, authenticated;
revoke all on function public.is_admin(), public.has_access(), public.join_board(text)
  from public, anon, authenticated;
grant usage on schema public to authenticated;
grant execute on function public.is_admin(), public.has_access(), public.join_board(text) to authenticated;
grant select on public.invitations to authenticated;
grant select, insert on public.events to authenticated;
grant update (title, date, time, location, description, theme, occasion) on public.events to authenticated;
grant select, insert, delete on public.contributions to authenticated;
grant update (display_name, category, title, quantity, note) on public.contributions to authenticated;

create policy "Admins can share the invitation" on public.invitations
  for select to authenticated using ((select public.is_admin()));
create policy "Invited browsers can read events" on public.events
  for select to authenticated using ((select public.has_access()));
create policy "Only admins can create events" on public.events
  for insert to authenticated with check ((select public.is_admin()) and created_by = (select auth.uid()));
create policy "Only admins can edit events" on public.events
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Invited browsers can read contributions" on public.contributions
  for select to authenticated using ((select public.has_access()));
create policy "Invited browsers can contribute" on public.contributions
  for insert to authenticated with check ((select public.has_access()) and user_id = (select auth.uid()));
create policy "Browsers can edit their own contributions" on public.contributions
  for update to authenticated using ((select public.has_access()) and user_id = (select auth.uid()))
  with check ((select public.has_access()) and user_id = (select auth.uid()));
create policy "Owners and admins can remove contributions" on public.contributions
  for delete to authenticated using ((select public.has_access()) and
    (user_id = (select auth.uid()) or (select public.is_admin())));

insert into public.invitations (id) values (1);
insert into public.events (id, title, date, theme, occasion, description)
values (
  'c436cb4f-4b1f-47a2-944e-b534743d894b', 'WeihnachtsBlunch', '2026-12-23',
  'winter', 'Brunch', 'Lieblingstasse mitbringen, Plätzchen teilen und gemeinsam das Jahr ausklingen lassen.'
);

notify pgrst, 'reload schema';
commit;
