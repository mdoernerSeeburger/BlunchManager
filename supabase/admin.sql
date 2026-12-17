-- Nach dem Erstellen eines bestätigten, nicht-anonymen Kontos unter
-- Authentication -> Users -> Add user -> Create new user ausführen.
-- Nur die E-Mail unten ersetzen. Hier KEIN Passwort eintragen.
do $$
declare
  admin_email text := 'DEINE-ORGA-EMAIL-HIER-EINTRAGEN';
  admin_id uuid;
begin
  select id into admin_id from auth.users
  where lower(email) = lower(trim(admin_email)) and not coalesce(is_anonymous, false)
    and email_confirmed_at is not null;
  if admin_id is null then
    raise exception 'Kein bestätigtes Orga-Konto mit dieser Adresse gefunden. Erst das Konto im Dashboard anlegen und die E-Mail bestätigen.';
  end if;
  insert into public.admins (user_id) values (admin_id) on conflict do nothing;
end;
$$;
