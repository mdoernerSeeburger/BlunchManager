-- Nach food-icons.sql ausfuehren. Bestehende Beitraege bleiben unveraendert.
begin;
alter table public.contributions drop constraint contributions_category_check;
alter table public.contributions add constraint contributions_category_check
  check (category in ('Süß', 'Salzig', 'Getränke', 'Snacks'));
alter table public.contributions drop constraint contributions_icon_check;
alter table public.contributions add constraint contributions_icon_check
  check (icon in ('fish', 'meat', 'bread', 'vegetables', 'dip', 'cheese',
    'fruit', 'cake', 'pizza', 'glass', 'coffee', 'snack', 'bowl'));
notify pgrst, 'reload schema';
commit;
