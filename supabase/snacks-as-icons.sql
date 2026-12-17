-- Snacks sind eine Symbolart, keine eigene Mitbringkategorie.
-- Vorhandene Snacks bleiben erhalten und werden unter Salzig eingeordnet.
begin;
update public.contributions
  set category = 'Salzig', icon = coalesce(icon, 'snack')
  where category = 'Snacks';
alter table public.contributions drop constraint contributions_category_check;
alter table public.contributions add constraint contributions_category_check
  check (category in ('Süß', 'Salzig', 'Getränke'));
notify pgrst, 'reload schema';
commit;
