# blunch.

Mitbringplaner für GitHub Pages + Supabase. Sechs Layouts, Eventstudio für die
Orga, Beiträge in Süß, Herzhaft und Getränke sowie optionale Event-Module.
**WeihnachtsBlunch am 23.12.2026** ist als erstes Event vorbereitet; Uhrzeit und
Ort bleiben offen.

Bei Winter-Events fallen dekorative Schneeflocken. Bei aktivierter Einstellung
für reduzierte Bewegung werden sie nicht angezeigt.

**Wer ist dabei?** zeigt in jedem Event alle Namen aus der Profilverwaltung,
unabhängig davon, ob diese Personen das jeweilige Event geöffnet haben. Die
Liste ist keine verbindliche Zusage. Verschiedene Browser zählen separat.
Event-Aufrufe werden für die persönliche Übersicht ab jetzt gespeichert;
frühere Aufrufe können nicht rückwirkend angezeigt werden.
Ohne Event-ID zeigt die App nur eine neutrale Startseite mit Orga-Zugang.
Bereits mit demselben Browser-Konto besuchte Events erscheinen dort als Links.
Nach dem Eventtag werden sie grau dargestellt und können in der Oberfläche nur
noch von der Orga geöffnet werden. Maßgeblich ist das Datum in Europe/Berlin;
die Datenbank sperrt dann auch den Zugriff auf Beiträge und Wichtelteilnahmen.
Event-Metadaten bleiben für die Eventübersicht sichtbar.
Nach dem Orga-Login kann im Eventstudio ein Event ausgewählt werden.

Die Eingabebeispiele für Mitbringsel und Menge passen sich an Layout und
Kategorie an, auch beim Wechsel im geöffneten Formular. Eigene Eingaben bleiben
dabei unverändert.
Beim Hinzufügen direkt in einer Kategorie ist diese fest vorgegeben. Der
allgemeine Button „Ich bringe mit“ und das Bearbeiten erlauben die Kategorienwahl.
Die Menge kann mit einer vorgeschlagenen oder frei eingegebenen Einheit wie
„Ring“ erfasst werden. Bisherige Freitext-Mengen bleiben erhalten.

Mit **Outlook-Termin** lässt sich eine Kalenderdatei (.ics) herunterladen und in
Outlook öffnen. Die Orga stellt die Dauer in ganzen Stunden im Event ein;
voreingestellt sind vier Stunden. Voraussetzung ist eine eingetragene Startzeit.
Der Termin verwendet die lokale Zeitzone des Kalenders;
Änderungen am Event aktualisieren heruntergeladene Termine nicht automatisch.

Beiträge zeigen Lebensmittel-Symbole, etwa Fisch, Fleisch, Brot, Gemüse oder Dips.
Die Erkennung läuft lokal anhand des Beitragsnamens (Regex); unbekannte Namen
bekommen das Standardsymbol ihrer Kategorie. Im Formular kann man ein Symbol
fest auswählen oder zu **Automatisch** zurückkehren. Die manuelle Wahl wird für
alle Teilnehmer gespeichert und bleibt bei Namensänderungen bestehen.
Die Symbole sind keine verlässlichen Allergen- oder Ernährungshinweise.

Über **Karten / Liste** lässt sich die Darstellung umstellen. Die Liste kann
ohne Gruppierung oder nach **Kategorie**, **Person** bzw. **Art des Mitbringsels**
angezeigt werden. „Art“ richtet sich nach dem automatisch erkannten oder manuell
gewählten Lebensmittel-Symbol. Die Personen-Gruppierung verwendet die
Browser-Identität, nicht nur den Namen. Ansicht und Gruppierung werden pro
Browser gespeichert; Beiträge, Rechte und die Ansicht anderer Kollegen ändern
sich nicht. Hierfür ist kein Datenbankupdate nötig.

## Bestehende Installation aktualisieren

Vor dem Veröffentlichen der Icon-Version einmal
[supabase/food-icons.sql](./supabase/food-icons.sql) im Supabase SQL Editor
ausführen. Das ergänzt nur das optionale Symbolfeld und dessen Schreibrecht;
vorhandene Beiträge bleiben erhalten und nutzen automatisch die Erkennung.

Für das Knabberzeug-Symbol [supabase/snacks.sql](./supabase/snacks.sql) und danach
[supabase/snacks-as-icons.sql](./supabase/snacks-as-icons.sql) ausführen.
**Snacks ist nur eine Symbolart**, keine eigene Mitbringkategorie. Eventuelle
Einträge aus der zwischenzeitlichen Snacks-Kategorie werden mit ihren bisherigen
Inhalten nach Herzhaft verschoben; manuelle Symbole bleiben erhalten, ansonsten
wird das Snacks-Symbol gesetzt. Chips, Nüsse und Popcorn werden auch automatisch
erkannt.

Die frühere Kategorie „Salzig“ heißt in der Oberfläche „Herzhaft“. Bestehende
Beiträge bleiben erhalten; intern wird aus Kompatibilitätsgründen weiterhin der
bisherige Datenbankwert verwendet. Dafür ist keine zusätzliche Migration nötig.

Für das optionale Schrottwichteln zusätzlich
[supabase/schrottwichteln.sql](./supabase/schrottwichteln.sql) ausführen. Die
Migration aktiviert das Modul beim bestehenden WeihnachtsBlunch; danach kann die
Orga es pro Event im Event-Formular ein- oder ausschalten. Kollegen können ihre
Teilnahme ändern oder zurückziehen. Zusagen werden eventbezogen und pro
Browser-Konto gespeichert und als Teilnehmerliste angezeigt. Die spätere
Geschenk-Auslosung ist noch nicht Teil dieser Funktion. Die Migration ändert
keine Mitbringbeiträge. Beim Deaktivieren bleiben bereits gespeicherte Zusagen
erhalten und sind nach erneutem Aktivieren wieder sichtbar.
Die Orga kann im Schrottwichtel-Modul eine PDF-Druckvorlage mit nummerierten
Kästchen herunterladen. Die Anzahl entspricht den beim Export aktuell
angemeldeten Wichtelteilnehmenden; die Kästchen können ausgeschnitten werden.

Für die zentrale Namensverwaltung danach
[supabase/admin-names.sql](./supabase/admin-names.sql) ausführen. Die Migration
übernimmt vorhandene Namen aus Beiträgen und Wichtel-Zusagen, richtet
schreibgeschützte Profile für Teilnehmende ein und synchronisiert spätere
Namensänderungen der Orga mit bereits vorhandenen Einträgen. Teilnehmende wählen
ihren Namen einmal beim ersten Beitritt; danach kann ihn nur die Orga ändern.

Für die einstellbare Eventdauer vor Veröffentlichung der App
[supabase/event-duration.sql](./supabase/event-duration.sql) ausführen.
Bestehende Events behalten alle Daten und erhalten vier Stunden als Startwert.

Für die eventbezogene Namensliste vor Veröffentlichung der App
[supabase/event-visits.sql](./supabase/event-visits.sql) nach der Namensverwaltung
ausführen. Bestehende Event-Aufrufe werden nicht nachträglich eingetragen.

Für das optionale Schrottwichteln zusätzlich
[supabase/schrottwichteln.sql](./supabase/schrottwichteln.sql) ausführen. Die
Migration aktiviert das Modul beim bestehenden WeihnachtsBlunch; danach kann die
Orga es pro Event im Event-Formular ein- oder ausschalten. Kollegen können ihre
Teilnahme ändern oder zurückziehen. Zusagen werden eventbezogen und pro
Browser-Konto gespeichert und als Teilnehmerliste angezeigt. Die spätere
Geschenk-Auslosung ist noch nicht Teil dieser Funktion. Die Migration ändert
keine Mitbringbeiträge.

## Einmalige Einrichtung

Die Anmeldung bei supabase.com über GitHub ist nur der Verwaltungszugang. Sie
richtet die Datenbank oder die Anmeldung in dieser App nicht automatisch ein.

### 1. Datenbank

Im Projekt `uouyerhkwsxndplurdua` den **SQL Editor → New query** öffnen.
Den gesamten Inhalt von [supabase/setup.sql](./supabase/setup.sql) einfügen und
**Run** wählen. Die Datei ist eine einmalige Migration und soll nicht erneut
auf eine bereits eingerichtete Datenbank angewendet werden.
Anschließend auch [supabase/food-icons.sql](./supabase/food-icons.sql) ausführen.
Danach [supabase/snacks.sql](./supabase/snacks.sql) ausführen.
Zum Abschluss [supabase/snacks-as-icons.sql](./supabase/snacks-as-icons.sql)
ausführen, damit Snacks nur als Symbolart geführt wird.
Anschließend [supabase/schrottwichteln.sql](./supabase/schrottwichteln.sql)
ausführen, um das optionale Event-Modul einzurichten und beim WeihnachtsBlunch
zu aktivieren. Zum Schluss [supabase/admin-names.sql](./supabase/admin-names.sql)
ausführen, damit die Profile und Admin-Namensverwaltung verfügbar sind.
Danach [supabase/event-duration.sql](./supabase/event-duration.sql) und
[supabase/event-visits.sql](./supabase/event-visits.sql) ausführen.

### 2. Teilnehmer ohne Login

Unter **Authentication → Sign In / Providers** (je nach Dashboard auch
**Providers**) **Anonymous Sign-ins** aktivieren. Anonyme Sitzungen sind technisch
authentifiziert, erfordern aber weder Passwort noch E-Mail. Das Orga-Team teilt
den zufälligen Einladungslink, die Kollegen geben nur ihren Namen ein.

Der Link steht nach der Einrichtung im Event unter **Einladungslink kopieren**.
Alternativ im SQL Editor mit der gewünschten Event-ID abfragen:

```sql
select 'https://mdoernerseeburger.github.io/BlunchManager/#invite=' || i.token
       || '&event=' || e.id::text
  from public.invitations i cross join public.events e
 where i.id = 1 and e.id = 'HIER-DIE-EVENT-UUID-EINSETZEN'::uuid;
```

**Diesen Link nur im vorgesehenen Teams-Chat teilen, nicht ins öffentliche
Repository schreiben.** Ohne Einladung und passende Sitzung sind Events und
Beiträge nicht lesbar. Linkinhaber können weitere Personen einladen. Eine
Beschränkung auf echte Firmenkonten oder verifizierte Namen besteht ausdrücklich
nicht. Bei Bedarf Supabase-CAPTCHA und passende Auth-Rate-Limits aktivieren;
vorher wäre der CAPTCHA-Dialog in der App zu ergänzen.

### 3. Separater Orga-Zugang

Unter **Authentication → Users → Add user → Create new user** ein normales,
bestätigtes Benutzerkonto mit einer eigenen Orga-E-Mail und einem starken
Passwort erstellen und **Auto Confirm User** aktivieren. Kein anonymes Konto
verwenden. Anschließend [admin.sql](./supabase/admin.sql) öffnen, die Orga-E-Mail
im Platzhalter ersetzen und das Skript im SQL Editor ausführen.
Alternativ die Benutzer-UUID verwenden:

```sql
insert into public.admins (user_id)
values ('HIER-DIE-BENUTZER-UUID-EINSETZEN');
```

Unter **Authentication → URL Configuration**:

- **Site URL:** `https://mdoernerseeburger.github.io/BlunchManager/`
- **Redirect URLs:** exakt dieselbe URL; für lokale Tests zusätzlich
  `http://127.0.0.1:4179/BlunchManager/`

Auf der Startseite **Orga-Zugang** wählen und mit der freigeschalteten E-Mail
und dem im Dashboard vergebenen Passwort anmelden. Das Passwort wird direkt von
Supabase geprüft und niemals im Repository hinterlegt. Ein separater
SMTP-Versand ist dafür nicht nötig.
Die App bietet keine öffentliche E-Mail-Registrierung. Nach Änderungen an den
Supabase-Signup-Einstellungen prüfen, ob neue anonyme Teilnehmer weiterhin
beitreten können.

Ein gemeinsam bekanntes Passwort im Frontend schützt keine Daten. Deshalb liegt
die Adminberechtigung in der Datenbank, nicht in JavaScript oder einem UI-Schalter.
Das Eventstudio bietet neue Events, Änderungen und die sechs vorausgefüllten Looks.

### 4. GitHub Pages

Im Repository **Settings → Pages → Source → GitHub Actions** wählen. Der Workflow
[pages.yml](./.github/workflows/pages.yml) testet und baut jeden Push nach `main`
und veröffentlicht die statischen Dateien. Node.js 24 oder neuer wird benötigt.

## Datenschutz und Grenzen

- Das Repository und der Frontend-Code sind öffentlich. Die Supabase-Projekt-URL
  und der Publishable Key sind bewusst öffentlich; die Daten schützt RLS.
- Keine Secret-/service_role-Keys, Passwörter oder Einladungslinks committen.
- Ohne Firmenfreigabe nur fiktive Daten verwenden. Externe Speicherung und
  anonyme Teilnahme vor echtem Team-Betrieb intern klären.
- Gleicher Browser = gleiche Teilnehmer-ID. Verschiedene Geräte werden als
  verschiedene Personen gezählt, auch bei gleichem Namen. Nach dem Löschen der
  Browserdaten sind eigene Beiträge nur noch durch die Orga entfernbar.
- Die Orga kann beliebige Beiträge entfernen; Teilnehmer nur ihre eigenen
  bearbeiten und entfernen. Der Name ist keine Identitätsprüfung.
- Neue Beiträge anderer Personen erscheinen nach **Aktualisieren** oder beim
  Zurückwechseln in das Fenster, nicht per Live-Push.
- Einladung wechseln: im SQL Editor `update public.invitations set token =
  replace(gen_random_uuid()::text,'-','') ||
  replace(gen_random_uuid()::text,'-','') where id = 1;`. Bereits erteilte Sitzungen
  behalten ihren Zugriff; zum Entziehen zusätzlich passende Zeilen in
  `public.board_access` löschen. Admins müssen separat aus `public.admins` entfernt
  werden.

## Lokal entwickeln und testen

```powershell
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run dev
```

`?demo=1` öffnet eine **getrennte Design-Demo** mit fiktiven Daten und
umschaltbarer Rolle. Sie sendet keine Event- oder Beitragsdaten nach Supabase.
Änderungen in der Demo verfallen beim Neuladen.

Die Tests führen die echten SQL-Regeln in einer lokalen PostgreSQL-Instanz
(PGlite) aus. Sie prüfen Einladungen, fehlende Berechtigungen, fremde Beiträge
und echte versus anonyme Admins. Eine Abnahme im tatsächlichen Supabase-Projekt
mit mindestens zwei Browserprofilen ist vor dem Team-Einsatz erforderlich.
