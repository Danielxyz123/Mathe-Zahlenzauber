-- =====================================================================
-- ZAHLENZAUBER – Plus, Elternportal und Admin (Supabase)
-- Nach einrichtung.sql einmal im Supabase-Dashboard unter „SQL Editor“ ausführen.
-- Darf mehrfach ausgeführt werden.
--
-- Danach das eigene Konto zum Admin machen (E-Mail anpassen):
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'DEINE-ADRESSE@example.de'
--   on conflict do nothing;
-- Beim ersten Öffnen von admin.html richtet der Admin den zweiten Faktor ein
-- (Authenticator-App, z. B. Google Authenticator, Aegis, 1Password). Ohne ihn liefern
-- die admin_*-Funktionen nichts. Supabase: Authentication → MFA → TOTP muss an sein.
-- Handy verloren? Faktor im SQL Editor löschen, dann neu einrichten:
--   delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'DEINE-ADRESSE@example.de');
-- =====================================================================

-- ---------- Admins (nur per SQL Editor pflegen, nie über die Webseite) ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  angelegt timestamptz not null default now()
);
alter table public.admins enable row level security;     -- keine Regeln = niemand liest sie über die Schnittstelle
revoke all on public.admins from anon, authenticated;

create or replace function public.ist_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.ist_admin() from public, anon;
grant execute on function public.ist_admin() to authenticated;

-- ---------- Plus-Freischaltung pro Elternkonto ----------
create table if not exists public.plus (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  bis       date,                                   -- letzter Tag mit Plus; leer = unbegrenzt
  notiz     text,                                   -- nur für Admins sichtbar (z. B. „Testfamilie“)
  geaendert timestamptz not null default now()
);
alter table public.plus enable row level security;  -- Zugriff nur über die Funktionen unten
revoke all on public.plus from anon, authenticated;

create or replace function public.hat_plus(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plus where user_id = uid and (bis is null or bis >= current_date));
$$;
revoke all on function public.hat_plus(uuid) from public, anon, authenticated;

-- für die Zugriffsregeln: hat der Aufrufer selbst gerade Plus?
create or replace function public.ich_plus() returns boolean
language sql stable security definer set search_path = public as $$
  select public.hat_plus(auth.uid());
$$;
revoke all on function public.ich_plus() from public, anon;
grant execute on function public.ich_plus() to authenticated;

-- Eltern fragen ihren eigenen Plus-Status ab
create or replace function public.mein_plus() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'aktiv', public.hat_plus(auth.uid()),
    'bis',   (select bis from public.plus where user_id = auth.uid()),
    'admin', public.ist_admin());
$$;
revoke all on function public.mein_plus() from public, anon;
grant execute on function public.mein_plus() to authenticated;

-- ---------- Eltern-Einstellungen (Spielzeiten, Sperre) ----------
-- einstellungen = { kinder: { <profilId>: { zeiten: {"0".."6": "aus" | {von,bis}}, limit: Minuten, gesperrt: bool, freiBis: ms } } }
create table if not exists public.eltern_einstellungen (
  user_id       uuid primary key references auth.users (id) on delete cascade,
  einstellungen jsonb not null default '{}'::jsonb,
  geaendert     timestamptz not null default now(),
  constraint einstellungen_groesse check (pg_column_size(einstellungen) < 100000)
);
alter table public.eltern_einstellungen enable row level security;
grant select, insert, update, delete on public.eltern_einstellungen to authenticated;

drop policy if exists "eigene Einstellungen lesen"   on public.eltern_einstellungen;
drop policy if exists "eigene Einstellungen anlegen" on public.eltern_einstellungen;
drop policy if exists "eigene Einstellungen ändern"  on public.eltern_einstellungen;
drop policy if exists "eigene Einstellungen löschen" on public.eltern_einstellungen;
-- Plus wird hier in der Datenbank geprüft, nicht im Browser: ohne gültiges Plus lassen sich
-- Einstellungen weder lesen noch schreiben (sie bleiben gespeichert und gelten wieder nach Verlängerung).
create policy "eigene Einstellungen lesen"   on public.eltern_einstellungen for select to authenticated using (auth.uid() = user_id and public.ich_plus());
create policy "eigene Einstellungen anlegen" on public.eltern_einstellungen for insert to authenticated with check (auth.uid() = user_id and public.ich_plus());
create policy "eigene Einstellungen ändern"  on public.eltern_einstellungen for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id and public.ich_plus());
create policy "eigene Einstellungen löschen" on public.eltern_einstellungen for delete to authenticated using (auth.uid() = user_id);

-- Grobe Formprüfung: { kinder: { <id>: {...} } }
alter table public.eltern_einstellungen drop constraint if exists einstellungen_form;
alter table public.eltern_einstellungen add constraint einstellungen_form check (
  jsonb_typeof(einstellungen) = 'object'
  and (einstellungen->'kinder' is null or jsonb_typeof(einstellungen->'kinder') = 'object'));

-- Eine Abfrage für Spiel und Portal: Plus-Status und (nur bei Plus) die Einstellungen.
-- Der Server entscheidet; der Browser bekommt ohne Plus gar keine Einstellungen.
create or replace function public.meine_regeln() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'aktiv', public.hat_plus(auth.uid()),
    'bis',   (select bis from public.plus where user_id = auth.uid()),
    'admin', public.ist_admin(),
    'einstellungen', case when public.hat_plus(auth.uid())
                          then (select einstellungen from public.eltern_einstellungen where user_id = auth.uid()) end);
$$;
revoke all on function public.meine_regeln() from public, anon;
grant execute on function public.meine_regeln() to authenticated;

drop trigger if exists einstellungen_geaendert on public.eltern_einstellungen;
create trigger einstellungen_geaendert before update on public.eltern_einstellungen
  for each row execute function public.spielstand_geaendert();

-- ---------- Admin-Protokoll ----------
create table if not exists public.admin_protokoll (
  id      bigserial primary key,
  zeit    timestamptz not null default now(),
  admin   uuid,
  ziel    uuid,
  email   text,
  aktion  text not null,
  details jsonb
);
alter table public.admin_protokoll enable row level security;
revoke all on public.admin_protokoll from anon, authenticated;

-- ---------- Admin-Funktionen (prüfen selbst, ob der Aufrufer Admin ist) ----------
create or replace function public.admin_pruefen() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.ist_admin() then raise exception 'kein Zugriff' using errcode = '42501'; end if;
  -- zweiter Faktor Pflicht: Anmeldung muss mit Code aus der Authenticator-App bestätigt sein
  if coalesce(auth.jwt()->>'aal', '') <> 'aal2' then raise exception 'zweiter Faktor fehlt' using errcode = '42501'; end if;
end;
$$;
revoke all on function public.admin_pruefen() from public, anon, authenticated;

-- Alle Konten mit Kennzahlen (keine Kindernamen, keine Spielinhalte)
drop function if exists public.admin_konten();
drop function if exists public.admin_plus_setzen(uuid, date, text);
create or replace function public.admin_konten()
returns table (user_id uuid, email text, angelegt timestamptz, letzte_anmeldung timestamptz, letzter_abgleich timestamptz,
               kinder int, aufgaben bigint, aufgaben_7 bigint, plus_bis date, plus_aktiv boolean, plus_notiz text, ist_admin boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_pruefen();
  return query
  select u.id, u.email::text, u.created_at, u.last_sign_in_at, s.geaendert,
         coalesce(jsonb_array_length(s.daten->'profile'), 0),
         coalesce((select sum(coalesce((p->'statistik'->>'aufgaben')::bigint, 0)) from jsonb_array_elements(s.daten->'profile') p), 0)::bigint,
         coalesce((select sum(coalesce((t.value->>'a')::bigint, 0))
                     from jsonb_array_elements(s.daten->'profile') p, jsonb_each(coalesce(p->'statistik'->'tage', '{}'::jsonb)) t
                    where t.key >= to_char(current_date - 6, 'YYYY-MM-DD')), 0)::bigint,
         pl.bis, (pl.user_id is not null and (pl.bis is null or pl.bis >= current_date)), pl.notiz,
         exists (select 1 from public.admins a where a.user_id = u.id)
    from auth.users u
    left join public.spielstaende s on s.user_id = u.id
    left join public.plus pl on pl.user_id = u.id
   order by coalesce(s.geaendert, u.created_at) desc;
end;
$$;
revoke all on function public.admin_konten() from public, anon;
grant execute on function public.admin_konten() to authenticated;

-- Gelöste Aufgaben und aktive Konten pro Tag (letzte 30 Tage)
drop function if exists public.admin_aktivitaet();
create or replace function public.admin_aktivitaet()
returns table (tag text, konten bigint, aufgaben bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_pruefen();
  return query
  select t.key, count(distinct s.user_id), sum(coalesce((t.value->>'a')::bigint, 0))::bigint
    from public.spielstaende s, jsonb_array_elements(s.daten->'profile') p, jsonb_each(coalesce(p->'statistik'->'tage', '{}'::jsonb)) t
   where t.key >= to_char(current_date - 29, 'YYYY-MM-DD') and coalesce((t.value->>'a')::bigint, 0) > 0
   group by t.key order by t.key;
end;
$$;
revoke all on function public.admin_aktivitaet() from public, anon;
grant execute on function public.admin_aktivitaet() to authenticated;

-- Plus freischalten oder verlängern (bis leer = unbegrenzt)
create or replace function public.admin_plus_setzen(ziel uuid, neu_bis date, neu_notiz text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_pruefen();
  insert into public.plus (user_id, bis, notiz, geaendert) values (ziel, neu_bis, neu_notiz, now())
    on conflict (user_id) do update set bis = excluded.bis, notiz = excluded.notiz, geaendert = now();
  insert into public.admin_protokoll (admin, ziel, email, aktion, details)
    values (auth.uid(), ziel, (select u.email from auth.users u where u.id = ziel), 'plus_setzen', json_build_object('bis', neu_bis, 'notiz', neu_notiz)::jsonb);
end;
$$;
revoke all on function public.admin_plus_setzen(uuid, date, text) from public, anon;
grant execute on function public.admin_plus_setzen(uuid, date, text) to authenticated;

-- Plus beenden (Einstellungen der Eltern bleiben gespeichert, greifen aber nicht mehr)
create or replace function public.admin_plus_beenden(ziel uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_pruefen();
  delete from public.plus where user_id = ziel;
  insert into public.admin_protokoll (admin, ziel, email, aktion)
    values (auth.uid(), ziel, (select u.email from auth.users u where u.id = ziel), 'plus_beenden');
end;
$$;
revoke all on function public.admin_plus_beenden(uuid) from public, anon;
grant execute on function public.admin_plus_beenden(uuid) to authenticated;

drop function if exists public.admin_protokoll_lesen();
create or replace function public.admin_protokoll_lesen()
returns table (zeit timestamptz, admin_email text, email text, aktion text, details jsonb)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_pruefen();
  return query
  select p.zeit, a.email::text, p.email, p.aktion, p.details
    from public.admin_protokoll p left join auth.users a on a.id = p.admin
   order by p.zeit desc limit 200;
end;
$$;
revoke all on function public.admin_protokoll_lesen() from public, anon;
grant execute on function public.admin_protokoll_lesen() to authenticated;
