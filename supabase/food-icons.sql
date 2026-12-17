-- Einmal fuer bestehende Installationen ausfuehren. Beitraege bleiben erhalten.
begin;
alter table public.contributions add column if not exists icon text
  check (icon in ('fish', 'meat', 'bread', 'vegetables', 'dip', 'cheese',
    'fruit', 'cake', 'pizza', 'glass', 'coffee', 'bowl'));
grant update (icon) on public.contributions to authenticated;
notify pgrst, 'reload schema';
commit;
