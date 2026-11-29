-- =====================================================================
-- ZAHLENZAUBER – Datenbank für Elternkonten (Supabase)
-- Einmal im Supabase-Dashboard unter „SQL Editor“ ausführen.
-- Pro Elternkonto genau ein Spielstand (alle Kinder-Profile der Familie als JSON).
-- Zugriff nur auf den eigenen Spielstand (Row Level Security).
-- =====================================================================

create table if not exists public.spielstaende (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  daten     jsonb  not null,                 -- { profile: [...], aktiv, ton, ... } wie im Browser-Speicher
  stand     bigint not null default 0,       -- Zeitstempel (ms) des Spielstands, für den Abgleich zwischen Geräten
  geaendert timestamptz not null default now(),
  constraint daten_groesse check (pg_column_size(daten) < 2000000)
);

alter table public.spielstaende enable row level security;
-- Zugriff über die Schnittstelle erlauben (neue Projekte geben neue Tabellen nicht mehr automatisch frei)
grant select, insert, update, delete on public.spielstaende to authenticated;

drop policy if exists "eigenen Spielstand lesen"   on public.spielstaende;
drop policy if exists "eigenen Spielstand anlegen" on public.spielstaende;
drop policy if exists "eigenen Spielstand ändern"  on public.spielstaende;
drop policy if exists "eigenen Spielstand löschen" on public.spielstaende;

create policy "eigenen Spielstand lesen"   on public.spielstaende for select to authenticated using (auth.uid() = user_id);
create policy "eigenen Spielstand anlegen" on public.spielstaende for insert to authenticated with check (auth.uid() = user_id);
create policy "eigenen Spielstand ändern"  on public.spielstaende for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "eigenen Spielstand löschen" on public.spielstaende for delete to authenticated using (auth.uid() = user_id);

-- Zeitpunkt der letzten Änderung automatisch setzen
create or replace function public.spielstand_geaendert() returns trigger
language plpgsql set search_path = public as $$
begin
  new.geaendert := now();
  return new;
end;
$$;
drop trigger if exists spielstand_geaendert on public.spielstaende;
create trigger spielstand_geaendert before update on public.spielstaende
  for each row execute function public.spielstand_geaendert();

-- Eltern können ihr Konto samt Spielstand selbst löschen (Elternbereich → „Konto löschen“)
create or replace function public.konto_loeschen() returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then
    raise exception 'nicht angemeldet';
  end if;
  delete from auth.users where id = auth.uid();   -- Spielstand wird über „on delete cascade“ mitgelöscht
end;
$$;
revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
