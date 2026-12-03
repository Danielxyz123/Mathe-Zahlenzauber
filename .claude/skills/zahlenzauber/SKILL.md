---
name: zahlenzauber
description: Arbeitswissen zur Mathe-App „Zahlenzauber“ (Grundschule Klasse 1–4, reines HTML/CSS/JS, live auf GitHub Pages). Verwenden bei jeder Änderung an Aufgaben, Schwierigkeit, Quartalen, Zauberwesen, Tieren, Elternbereich, Speicher/Sicherung, PWA, Release-Datei oder Veröffentlichung dieser App – auch wenn der Nutzer nur „die App“, „die Matheapp“, „das Spiel“ oder „online stellen“ sagt.
---

# Zahlenzauber – Arbeitswissen

Mathe-Abenteuer für Grundschulkinder: Zauberer-Avatar, Karte mit 8 Gebieten, Kämpfe gegen Monster durch Rechenaufgaben. Kein Framework, kein Build, keine Bilddateien (alles SVG im Code). Alle Texte und Bezeichner auf Deutsch.

**Live:** https://danielxyz123.github.io/Mathe-Zahlenzauber/ (Repo `Danielxyz123/Mathe-Zahlenzauber`, öffentlich, GitHub Pages von `main` / root). **Jeder Push auf `main` ist sofort für alle Kinder online.** Arbeitsbranch: `feature/neue-module-klasse-1-4`, `main` wird auf denselben Stand vorgespult.

## Wünsche des Nutzers (immer beachten)

- Antworten knapp halten.
- **Muss auf Safari 15 laufen (iPad Air 2, iOS 15.8.8)** – dazu auf aktuellen iPhones/Android/PCs. Jede Änderung an JS/CSS gegen die Safari-15-Fallen unter „Stolperfallen“ prüfen; im Zweifel ältere, breit unterstützte Schreibweise wählen.
- **Vor dem Online-Stellen gründlich testen** (siehe Testablauf) und erst nach Zustimmung pushen.
- Ziel der Schwierigkeit: Kind schafft ~3 von 4 Aufgaben – nie frustrierend schwer, nie langweilig.
- Klasse 1 bleibt im Zahlenraum bis 20.
- Keine fremden Marken/Figuren (z. B. keine Pokémon): nur eigene Zauberwesen.
- Bestehende Tiere (Dino, Pferd, Spinne, Drache, Katze, Hund, Hai, Eule) und Monster bleiben immer erhalten.
- Datenschutz: Kinder spielen. Ohne Elternkonto bleiben alle Daten auf dem Gerät; nur das freiwillige Elternkonto speichert E-Mail und Spielstand bei Supabase (EU). Keine Werbung, kein Tracking. Rückmeldungen nur per E-Mail durch die Eltern, ohne Namen.
- Commits nur mit der GitHub-Noreply-Adresse (`45572823+Danielxyz123@users.noreply.github.com`, ist in der lokalen git-Config gesetzt), nie mit der privaten E-Mail. Commit-Nachrichten auf Deutsch.
- Release-Dateien heißen versioniert, z. B. `release/zahlenzauber_V3.html`; `release/zahlenzauber_V2.html` ist eine lokale Datei des Nutzers und wird nicht committet.

## Umzug (geplant, Stand 2026-12-02)

Nutzer will weg von GitHub Pages und das Repo auf **privat** stellen. Gewählte Domain: **mathe-zahlenzauber.de** (DENIC: frei am 2026-12-02; muss der Nutzer selbst registrieren). `zahlenzauber.de` ist vergeben (fremde Firma) → Markenrecht beim DPMA prüfen. Vorschlag: deutscher Webhoster (all-inkl/Strato/IONOS/Hetzner, AVV), Deploy per GitHub Actions/SFTP aus privatem Repo, Google Fonts lokal einbinden. Beim Umzug beachten: Spielstand hängt am Ursprung → Kinder vorher mit Elternkonto abgleichen bzw. sichern; Supabase-Redirect-URL ergänzen; github.io durch Hinweisseite „umgezogen“ ersetzen (kleines öffentliches Repo); Links in README, `datenschutz.html`, Skill, Memory anpassen.

## Elternkonto / Server

Freiwilliges Elternkonto (E-Mail + Passwort) über Supabase; Code `kern/konto.js`, Konfiguration `daten/server.js` (nur URL + publishable key), Datenbank `supabase/einrichtung.sql`.
**Alle Login-/Server-Details** (Projekt, Einstellungen, To-dos) stehen im **privaten** Repo `Danielxyz123/Zahlenzauber_Secrets` (lokal `C:\A_Daten\Git\Zahlenzauber_Secrets`, `README.md`). Änderungen an Supabase-Einstellungen dort nachtragen. Niemals secret/service_role key oder Passwörter in das öffentliche Spiel-Repo.
- **Status:** seit 2026-11-29 öffentlich freigeschaltet (Commit `ddf9a07`), Login-Ablauf mit echtem Konto getestet.
- **Offen (rechtlich, Nutzer entscheidet):** `datenschutz.html` hat noch Platzhalter (Name, Anschrift, Datum); Auftragsverarbeitungsvertrag (DPA) mit Supabase noch nicht abgeschlossen; Schriften kommen noch von Google Fonts (IP geht an Google – Vorschlag: lokal einbinden).
- **Abgleich pro Kind** (seit 2026-12-02): Drei-Wege-Zusammenführung je Profil gegen `localStorage['zahlenzauber.abgleichBasis']` (`{nutzer, profile: {id: kanonischer JSON}}`). Nur hier geändert → behalten; nur im Konto → übernehmen; beide (dasselbe Kind auf 2 Geräten) → mehr Aufgaben gewinnt; neue Kinder dazu, gelöschte weg. Keine Eltern-Rückfrage mehr. Hochladen per `PATCH …&stand=eq.<erwartet>` (bzw. POST ohne Datensatz); leere Antwort/409 → neu abgleichen. `Z.D.abgleichStand` = Server-`stand` beim letzten Abgleich (schneller Weg: nur `stand` lesen). Aktives Kind wird nur ausgetauscht, wenn Karte/Kinderauswahl sichtbar und kein Kampf/Fenster offen (`ruhig()`), sonst `spaeter` → beim nächsten `karte`-Ereignis. Bei Anmeldung/Abmeldung wird die Basis gelöscht (sonst könnten Profile eines anderen Kontos als „gelöscht“ gelten). Sitzung in `localStorage['zahlenzauber.konto']`.
- **Vorfall 2026-12-02 (behoben):** Zwei Kinder spielten gleichzeitig auf zwei Geräten mit demselben Konto → nach jedem Sieg kam „Welchen Spielstand behalten?“ (alter Abgleich ersetzte den ganzen Stand), und die Wahl hätte die Fortschritte des anderen Kindes gelöscht. Zusätzlich ersetzte das Fenster das Sieg-Fenster (`G.overlay` schließt alle offenen Fenster; `Z.kampf` ist dort schon `null`) → Kind hing in der Arena ohne Knöpfe.
- Lehren: Supabase/Postgres-`jsonb` sortiert Schlüssel um → JSON nie per `JSON.stringify` vergleichen, sondern `kanon()` (sortierte Schlüssel) nach `normiert()` (= `G.sicherungPruefen`). Nie ein `G.overlay` aus Hintergrund-Code öffnen, solange ein anderes Fenster offen sein kann. Bei mehreren Kindern startet das Spiel nach `location.reload()` in der Kinderauswahl → aktives Kind lieber im Speicher austauschen und `G.karte()` neu zeichnen.
- Abgleich testen ohne echtes Konto: im Browser-Pane `window.fetch` für `ZZ.server.url` durch einen Fake-Server ersetzen (GET/POST/PATCH mit `stand=eq`, Schlüssel beim Speichern umsortieren wie jsonb), Sitzung `{url, zugang, erneuern, ablauf: Date.now()+1e9, nutzer:{id}}` in `zahlenzauber.konto` setzen, dann `ZZ.spiel.konto.abgleichen('speichern'|'start'|'anmeldung')`. Danach `localStorage.clear()` (sonst 401 gegen den echten Server).
- Lokal testen: Redirect `http://localhost:8765/**` ist erlaubt; Bestätigungslinks aus Mails nur im Browser-Pane öffnen.

## Plus, Elternportal, Admin (gebaut 2026-12-03, noch nicht live)

- **Datenbank:** `supabase/plus.sql` (nach `einrichtung.sql` im SQL Editor ausführen). Tabellen `admins` (nur per SQL pflegen), `plus` (user_id, bis = letzter Tag, leer = unbegrenzt, notiz), `eltern_einstellungen` (jsonb, lesen UND schreiben nur mit Plus via `ich_plus()`, Formprüfung `einstellungen_form`), `admin_protokoll`. RPCs: `meine_regeln()` → `{aktiv, bis, admin, einstellungen}` (Einstellungen nur bei Plus; einzige Quelle für Spiel `kern/spielzeiten.js` und Portal – Plus entscheidet der Server, nie der Browser), `mein_plus()` → `{aktiv, bis, admin}` (Admin-Seite); `admin_konten/aktivitaet/plus_setzen(ziel, neu_bis, neu_notiz)/plus_beenden/protokoll_lesen` prüfen selbst `ist_admin()`. Admin sieht nur E-Mail + Kennzahlen, keine Kindernamen.
- **Seiten** (gleicher Ursprung → gleiche Sitzung `zahlenzauber.konto`): `eltern.html` + `seiten/eltern-portal.js` (Übersicht: `kurzKarte` pro Kind, Klick → `#kind=<id>` Detail mit „← Alle Kinder“, Browser-Zurück via hashchange; Auswertung pro Kind, Kind löschen, Spielzeiten), `admin.html` + `seiten/admin.js` (nirgends verlinkt außer für Admins im Portal; `noindex`), gemeinsam `seiten/konto-seite.js` (`KS`) und `seiten/seiten.css`. Portal lädt `engine.js` + Module nur für Modulnamen.
- **Kind löschen im Portal:** Profil aus `spielstaende.daten` entfernen, `PATCH …&stand=eq.<alt>` mit neuem `stand` → Geräte entfernen es beim nächsten Abgleich (Drei-Wege-Abgleich: unverändert seit Basis = gelöscht).
- **Spielzeiten im Spiel:** `kern/spielzeiten.js`. `ZZ.spielzeiten.pruefen(regel, jetzt, minutenHeute)` (auch im Portal). Regel pro Kind: `{zeiten:{"0".."6": "aus"|{von,bis}}, limit, gesperrt, freiBis}`; Reihenfolge: freiBis > gesperrt > Wochentag > Limit. Regeln + Plus werden alle 2 Min. / bei Sichtbarkeit geholt, gemerkt in `zahlenzauber.regeln` (gilt nur für dasselbe Konto). Tageslimit zählt pro Gerät (`zahlenzauber.spielzeit`). Sperre = eigene Ebene `.spielpause` (keine `.overlay`, sonst schließt `G.overlay` sie), nie im Kampf; `starteKampf` prüft vorher. Knöpfe „Anderes Kind“, „Eltern“ (Elterntor).
- **Standardwerte mit Plus** (Nutzer 2026-12-03, `ZZ.spielzeiten.STANDARD`/`vollstaendig()`; gelten auch ohne gespeicherte Einstellung): Lernzeit 20 Min./Tag (`limit`), Ankündigung 5 Min. vorher (`warnung`, Toast „Noch X Minuten Lernzeit“, einmal pro Kind/Tag/Ende über sessionStorage), Menüzeit 2 Min. am Stück (`menue`) in Laden/Tieren/„Zauberer bearbeiten“ (neues Kind zählt nicht) → Hinweis, zurück zur Karte, `G.ausruestung/tiere/erstellen(profil)` gesperrt bis 5 richtige Antworten oder ein Sieg. Kinder-Texte sagen „Lernzeit“, nicht „Spielzeit“. `kern/spielzeiten.js` muss nach den Bildschirmen und vor `start.js` geladen werden (umhüllt G-Funktionen).
- **Lernstand & Training (Plus, 2026-12-03)** – modular, je Datei eine Aufgabe:
  - `kern/lernprotokoll.js`: hört auf Ereignis `antwort` (aus `kampf.js`), schreibt `P.lernprotokoll[Montag][modulId] = [aufgaben, richtig, stufe]`, 10 Wochen, ohne sichere/Wiederholungs-Aufgaben. Läuft für alle (Verlauf schon vor Plus).
  - `kern/lernstand.js`: reine Rechnung ohne DOM, `ZZ.lernstand.analysieren(P)`. **Lernstand = Stufe, nicht Trefferquote** (Engine regelt auf ~75 % ein; 70 % ist normal, keine Schwäche – Fehler vom 03.12. korrigiert). Status je Modul: sicher (erreichbare Stufe `maxStufe` + ≥ 80 % auf der Stufe), gut (erreichbare Stufe), aufbau (darunter, < 20 Aufgaben), ueben (darunter festgefahren ≥ 20 Aufgaben), schwer (Einstiegsstufe `startStufe` < 60 %), wenig, offen. Quote nur aus `stand.verlauf` (aktuelle Stufe). Trends: Stufenwechsel vor Quote (Aufstieg = Fortschritt). Abgeschaltete Module nicht empfehlen. Alle Schwellen in `GRENZEN`.
  - `kern/training.js`: **Trainingsmission**. Eltern-Einstellung `kinder[id].training = {auftraege:[{id, modul, ziel}], auto, pflicht, beimischen 0|20}` (altes `{modus,…}` wird übernommen); Kind-Stand `P.training = {erreicht:{auftragId:ms}, missionen:{tag:n}}`. Ziel erreicht = Stufe > Ziel oder auf Zielstufe 4 von 5. Karte: Missionskarte über dem Tagesauftrag → `G.starteKampf(g, false, {mission})`, Gegner 8 LP, +15 Münzen. Pflicht über neuen Andockpunkt `kampfVorher` (auch Lernzeit-Sperre hängt dort). Beimischen nie bei Boss/Event. Werte in `KONFIG`.
  - Portal: `seiten/portal-lernstand.js` – „Hier hakt es“ mit Knopf „🎯 Trainieren lassen“ (legt Auftrag mit Ziel = erreichbare Stufe an), Aufträge mit Fortschritt/✕, Thema hinzufügen, Häkchen Automatik/Pflicht/Beimischen (speichert sofort). Nur bei Plus.
- **Offen:** Admin-2FA ist drin: `admin_pruefen` verlangt `auth.jwt()->>'aal' = 'aal2'`; admin.js richtet TOTP beim ersten Öffnen ein (QR + Schlüssel), danach Code-Abfrage (`KS.auth`, `KS.stufe`, `KS.sitzungUebernehmen`). Notzugang: Faktor per SQL löschen (`auth.mfa_factors`), steht im Kopf von plus.sql. Supabase-Dashboard-Konto ist der Generalschlüssel → dort eigene 2FA. Bezahlung noch nicht (Plus wird von Hand freigeschaltet). Lernstand-Auswertung im Portal rechnet der Browser aus dem eigenen Spielstand – nur die Anzeige ist an Plus gebunden (bewusst, keine Schutzlücke für fremde Daten).

## Aufbau (wichtigste Dateien)

| Datei | Inhalt |
|---|---|
| `index.html` | Bildschirme und Reihenfolge der Skripte (Kern → Grafik → Tiere → Daten → Module → Events → Extras → Spielstand/Oberfläche/Sicherung → Bildschirme → `kern/start.js`) |
| `kern/engine.js` | `ZZ.modul()`, adaptive Schwierigkeit (`ANPASSUNG`), Quartale, `pruefe`, `bewerte`, `zuSchwer`, Andockpunkte `ZZ.bei/ausloesen` |
| `kern/balance.js` | Tempo-Werte: Kampf (inkl. `zuSchwerProKampf`), Belohnungen, Tiere, Überraschungen, `wesen` |
| `kern/sicherung.js` | Export/Import, Speicherdatei (File System Access API, Chrome/Edge), `G.istApp/istHandy` |
| `daten/lehrplan.js` | Ab welchem Quartal ein Modul je Klasse aktiv ist |
| `daten/wesen.js`, `grafik/wesen.js`, `extras/zauberwesen.js` | Zauberwesen: Daten, SVG-Baukasten, Mechanik + Abschnitt im Tier-Bildschirm |
| `daten/kontakt.js` | E-Mail-Adresse für Rückmeldungen (öffentlich sichtbar!) |
| `modules/*.js` | 59 Aufgabenmodule, Vorlage in `modules/_vorlage.js` |
| `bildschirme/*.js` | profil, karte, kampf, laden, zauberbuch, tiere, eltern |
| `sw.js`, `manifest.webmanifest`, `bilder/` | PWA: offline, installierbar (Home-Bildschirm iPhone/Android). Service Worker „erst Netz, dann Cache“ |
| `tools/einzeldatei.py [name.html]` | Baut alles in eine Datei nach `release/` |
| `tools/symbole.py` | Erzeugt App-Symbole (Pillow) |
| `.nojekyll` | Muss bleiben, sonst liefert GitHub Pages `tiere/_basis.js` nicht aus |

Gemeinsamer Zustand: `ZZ.spiel.zustand` (`P` = aktives Profil, `D` = alle Daten, `kampf`). Speicher: `localStorage['zahlenzauber.v1']`. Andockpunkte: `kampfStart`, `arena`, `richtig`, `sieg`, `karte`, `tiere`. Schnittstelle für Erweiterungen: `ZZ.ui` (overlay, schliesse, toast, piep, speichern, pruefeAbzeichen, …).

## Aufgabenmodule

`ZZ.modul({ id, titel, klassen, bereich, stufen, erzeuge(stufe, ctx) })`, `ctx = { klasse, quartal, h, bild }`.
- Optionale Felder: `stufenFuer: { klasse: maxStufe }`, `skaliert: true` (Modul passt Zahlenraum selbst an die Klasse an → startet höchstens 1 Stufe höher).
- Rückgabe: `{ frage, antwort, erklaerung, typ?, optionen?, bild?, einheit?, hinweis?, vorlesen?, komma? }`.
- Antworten im Zahlenfeld: ganze Zahlen bis 7 Ziffern. Kommazahlen (Euro) nur mit `komma: true` → Komma-Taste; `pruefe` vergleicht Zahlen nach Wert (2 = 2,0 = 2,00 und 2,5 = 2,50).
- Preise in der Frage mit Komma → Antwort in Euro mit `komma: true`, nicht in Cent.
- Zahlenmauern: immer genau ein leerer Stein, mit einem Rechenschritt lösbar.
- Neues Modul: in `index.html` eintragen, ggf. in `daten/lehrplan.js` ein Startquartal setzen, README-Tabelle ergänzen.
- **Klasse 1 kann noch nicht sicher lesen:** Aufgaben für Klasse 1 möglichst `lesefrei: true` (Bilder statt Text, kurze Frage) und **immer** mit `sprich` (natürlicher Vorlesetext). Klasse 1 liest automatisch vor (`profil.vorlesen` auto|immer|nie). Bild-Bausteine in `grafik/bild-objekte.js` (menge, bildPlus, grosseZahl, froschStrahl, rechendreieck, rechenkette, stift, teilen; neue Gegenstände in `DINGE`/`NAMEN`). Bei mehreren Bild-Antworten `platzFuer` setzen, damit Gegenstände gleich groß sind (sonst vergleicht das Kind Größe statt Anzahl). Zahlenstrahlen schmal halten (≤ 12 Schritte sichtbar), sonst sind Zahlen auf dem Handy unlesbar.
- **Vorlesen** (`kern/oberflaeche.js`, `G.sprechbar`): wandelt Zeichen und Abkürzungen vor der Sprachausgabe um (☐ → „wie viel“, ≈ → „ungefähr“, ◯ → Pause, T/H/Z/E/ZT/HT → Tausender …, cm/ml/kg/ct/€/h/min → ausgeschrieben, „4,50 €“ → „4 Euro 50 Cent“, „z. B.“, doppelte Satzzeichen). Sonst buchstabiert die Sprachausgabe „Te, Ha, Ce-Te“ – das hat der Nutzer als „unbekannte Wörter“ gemeldet (2026-12-02). Neue Abkürzungen dort eintragen. Prüfen: alle Module erzeugen, `G.sprechbar(text)` auf übrige Abkürzungen durchsuchen.
- Wortwahl für Kinder: keine Fachverben wie „addiere/subtrahiere/multipliziere/erhalte“ (→ „rechne plus …, dann kommt … heraus“), keine „Kombinationen“; in Sachaufgaben statt Pronomen den Namen wiederholen (Namen sind gemischt Jungen/Mädchen – „Paul … Sie bekommt“ war ein Fehler). Dativ beachten („bei den Einern“).
- Zusammengesetzte Größen immer mit Zeichen: „48 cm + 2 mm = ☐ mm“ (nicht „48 cm 2 mm“ – Nutzer fand das unverständlich).

## Schwierigkeit (engine.js, `ANPASSUNG`)

Startstufe nach Klasse; Einstufung (2 richtige in Folge bis zum ersten Fehler); Fenster der letzten 5 (≥4 richtig hoch, ≤2 oder 2 Fehler in Folge runter); Tempo-Bonus; Bremse nach Abstieg; Frustschutz (nach 2 Fehlern eine sichere Aufgabe); Fluss über die letzten 10 (Ziel 65–90 %), knifflige Bonusaufgaben; Auffrischen nach 21 Tagen; Abwechslung (letzte 3 Module meiden, keine Aufgabe doppelt in 80, 12 % Wiederholung leichter).
**Quartale:** `profil.quartal` 1–4 oder leer = automatisch (Aug–Okt 1., Nov–Jan 2., Feb–Apr 3., Mai–Jul 4.). Module erst ab `lehrplan`-Quartal aktiv; bei neuen Themen der eigenen Klasse wächst `maxStufe` mit der Zeit seit Einführung. `ZZ.maxStufe/startStufe(m, profil)` immer mit dem Profil aufrufen.
**„Zu schwer“:** Knopf in jeder Aufgabe, max. 3 pro Kampf; Lösung zeigen, kein Herz verlieren, Stufe −1, nächste Aufgabe sicher, Eintrag in `profil.feedback` (Elternbereich → Rückmeldungen → mailto).

**Belohnungstempo (2026-12-02 verlangsamt, Nutzer-Wunsch):** Vorher war alles nach ~2–3 Wochen erreicht (4 Gebiete ~190 Aufgaben, Großmeister ~475). Jetzt `xpProRichtig` 5 / `xpBoss` 15 (statt 10/30) und `siegeFuerBoss` 6 (statt 4) → Großmeister ~950, alle Gebiete ~280 Aufgaben. Stufenformel (`level` in `kern/spielstand.js`) bewusst **nicht** geändert, damit bestehende Kinder nicht im Rang zurückfallen; besiegte Bosse bleiben erreichbar und zeigen volle Sterne. Bei künftigen Tempo-Änderungen immer so vorgehen: Zufluss ändern, nicht die Schwellen.

**Welten 5–8 (2026-12-03, Nutzer: „Kind hat bald alle durch“):** Kristallhöhle (muster+zahlen), Korallenriff (groessen+daten), Feuerberg (zahlen+raum), Sternenturm (alle Bereiche, Finale). **Seit 2026-12-03 eine Datei pro Welt:** `daten/welten/<id>.js` mit `ZZ.welt.anmelden({ id, reihe, name, im, text, bereiche, hp:{normal,boss}, monster:{…, boss:true}, wesen?, szene:{himmel,licht,huegel,ohneWolken,ohneSonne, amHimmel/nachSonne/oben/hinten/vorne: H => SVG} })` + Zeile in `index.html` nach den anderen Welten. IDs nie ändern (Spielstand). `reihe` bestimmt die Kartenreihenfolge (10, 20 …; Lücken lassen). Lebenspunkte stehen an der Welt, nicht mehr in balance.js; Test verlangt steigende LP. `ZZ.welt.fehler` sammelt abgelehnte Welten. Abzeichen `b8`/`tAlle` zählen Welten/Monster automatisch.
**Meisterprüfungen** (`extras/meisterpruefung.js`, Zahlen in `balance.meister`): in befreiten Welten, Boss mit +2 LP je Stufe (max 40), `P.gebiete[id].meister` ohne Obergrenze, Abzeichen meister1/meisterAlle/grossmeister. Damit geht es nach der letzten Welt endlos weiter.
**Spielstand-Schema** (`kern/schema.js`): `p.version`, `FELDER` (Typ + Standard), `SCHRITTE` (nur anhängen, nie ändern). Neues Profilfeld: in FELDER oder per `ZZ.schema.feld()` aus Erweiterungen; Umbau nötig → VERSION+1, Schritt anhängen, alten Beispielstand in `tests/schema.test.js`. Unbekannte Felder bleiben erhalten, neuere Versionen werden nicht zurückgebaut. `G.migriere` ruft nur noch `ZZ.schema.aktualisieren`.

## Avatar des Kindes (2026-12-03, Nutzer: „schöner, Mädchen und Junge, Eltern sollen ändern können“)
- `grafik/avatar.js` (ZZ.aussehen): Kopf, Ohren, Hals, Augen (Iris-Farbe, Brauen, Wimpern nur bei `typ: 'maedchen'`), Mund, Sommersprossen, 12 Frisuren (`frisur(id, { name, fuer: 'maedchen'|'junge'|'beide', hinten(H), vorne(H) })`), Haarschmuck. `ZZ.kunst.avatar` zeichnet Körper/Hut/Brille und ruft `hinten`/`vorne`. Pferdeschwanz links (rechts ist der Zauberstab). Ohne `typ`: aus der Frisur geschlossen (`typVon`). `a.nurKopf` lässt den Stab weg (Editor-Bildchen).
- `grafik/avatar-editor.js` (ZZ.avatarEditor): EINE Oberfläche für Erstellen (profil.js), Elternbereich (eltern.js → `G.aussehenAendern`, Overlay, erst „Speichern“ übernimmt) und Elternportal (eltern-portal.js, Karte „Aussehen ändern“). Bringt eigenes CSS (ae-…) mit. Alle Frisuren für alle; nur Reihenfolge nach typ.
- Portal speichert über `spielstandAendern()` (bedingtes PATCH auf `stand`), nur Aussehen-Felder (Hut/Brille/Muster aus dem Laden bleiben, Umhang nur aus `besitz.robe`). Konto-Abgleich: `ELTERN_FELDER = ['avatar']` in kern/konto.js – hat nur eine Seite das Aussehen geändert, gewinnt diese Änderung auch, wenn sonst der andere Stand (mehr Aufgaben) gewinnt.
- Zeilenenden: Dateien sind gemischt LF/CRLF. Python immer mit `newline=''` lesen/schreiben, sonst wird die ganze Datei umgestellt.

## Zauberwesen

12 Linien × 3 Formen, Elemente Feuer/Wasser/Pflanze/Blitz/Luft/Stein/Stern. Start: Auswahl aus 3 (`start: true`) nach dem ersten Sieg oder im Tier-Bildschirm. Aktives Wesen kämpft mit, Kraft: richtig +1, Sieg +3, Boss +8. Entwicklung: Form 2 bei 50 Kraft + 1 Boss, Form 3 bei 150 Kraft + 2 Bosse; Animation auf der Karte. Wilde Wesen nur nach **fehlerfreien** Siegen (20 %, `begegnungMaxFehler`, `gebiete`, `selten`) – der Nutzer will, dass Wesen Leistung erfordern. Profilfelder: `wesen`, `wesenAktiv`, `wesenEntwicklung`, `wesenBegegnung`, `wesenSpaeter`. Neues Wesen = Eintrag in `daten/wesen.js` (Teile: ohren, schwanz, extras – siehe Kopfkommentar).

## Testablauf (vor jedem Online-Stellen)

0. **Automatische Tests** (`tests/`, seit 2026-12-03): `http://localhost:8765/tests/` öffnen, dann per JS `window.TESTERGEBNIS` abfragen (`{ ok, fehler, fehlschlaege }`). Muss 0 Fehler haben. Eigener Mini-Testrahmen (`tests/rahmen.js`, ohne Pakete). `tests/lader.js` lädt die Skripte aus `index.html` (neue Module automatisch) + Testdateien (Liste `TESTDATEIEN`). `spiel.test.js` lädt das ganze Spiel im iframe (srcdoc mit `<base>`), ersetzt `fetch` durch einen Fake (kein echter Server), täuscht Konto/Plus über `localStorage` vor. Der Spielstand des Browsers wird gesichert und danach wiederhergestellt. Konto-Abgleich ist über `G.konto._test` (zusammenfuehren, basisSetzen) testbar. CI: `.github/workflows/pruefen.yml` bei jedem Push → `npm run lint` (eslint.config.js: ES2021 + kein RegExp-Lookbehind via eslint-plugin-es-x, nur echte Fehlerregeln, kein no-undef wegen gemeinsamer Globals) und `npm test` (tests/ci.js: eigener Node-Webserver, Playwright-Chromium, blockt alle Anfragen außer localhost). Lokal ist kein Node installiert → Ergebnis in GitHub Actions ansehen (`gh run list`). Bei neuen Funktionen: Test dazuschreiben. Zufall beachten (Event-Monster im Winter ändern LP!) → Zufallsabhängiges mehrfach prüfen.
1. Server: `.claude/launch.json` (Name `zahlenzauber`, `python -m http.server 8765`) → `preview_start`. Nach Änderungen Browser-Cache umgehen: Skripte mit `fetch(src, { cache: 'reload' })` neu laden, dann `location.reload()`.
2. Im Browser per JS: alle Module × Klassen 1–4 × Quartale 1–4 × Stufen erzeugen; prüfen: keine Exceptions, `ZZ.fehler` leer, Eingabe-Antworten nur Ziffern (bzw. Komma-Zahl bei `komma`), richtige Antwort genau einmal in den Optionen (`ZZ.pruefe(a, o.wert)` – Optionen sind Objekte `{wert, anzeige}`). Stand 2026-12-02: 68 Module, 16 200 Aufgaben ohne Befund.
3. Simulation: `ZZ.neueAufgabe`/`ZZ.bewerte` mit Kindern unterschiedlichen Könnens → Trefferquote ~70–80 % bei mittleren Kindern.
4. Oberfläche durchklicken: Profil anlegen (Klasse + Quartal), Kampf, „Zu schwer“, Sieg, Zauberwesen (Startwahl, Entwicklung, Begegnung), Tier-Bildschirm, Elternbereich; Handy-Ansicht (`resize_window` mobile).
5. Konsole auf Fehler prüfen (vorher eine Marke loggen, alte Meldungen ignorieren). Testdaten aus `localStorage` löschen, Service Worker/Caches leeren, Viewport zurücksetzen.
6. `python tools/einzeldatei.py zahlenzauber_V3.html`, README aktualisieren.
7. Commit, `git push origin HEAD:main HEAD`, dann warten, bis die Live-Seite die Änderung ausliefert (curl mit Cache-Buster), und live einmal laden.

## Stolperfallen

- **Ältestes Zielgerät: iPad Air 2 mit iOS 15.8 (Safari 15).** Dort getestete Fallen:
  - Landschaften (Gebietskarten, Arena) als CSS-Hintergrundbild (`ZZ.kunst.szeneHintergrund(id)`), nicht als eingebettetes `<svg>` mit `position: absolute` – Safari 15 legte das SVG über Text, Monster und „Kämpfen“ (z-index und translateZ halfen nicht).
  - Kein negativer `z-index` für Hintergründe (Landschaft lag sonst über Text und „Kämpfen“). Hintergrund `z-index: 0`, Inhalte `position: relative; z-index: 1`.
  - `color-mix()` u. Ä. nur in `@supports`: eine Zeile mit `var()` + unbekannter Funktion macht die ganze Eigenschaft leer, die Ersatzzeile davor greift dann nicht.
  - `backdrop-filter` immer zusätzlich mit `-webkit-backdrop-filter`.
  - Kein JS ab ES2022+ (kein Lookbehind, `.at()`, `findLast`, `structuredClone`, Klassen-`static {}`); Safari-16-CSS (Container Queries, Nesting, `:has` nur ab 15.4) meiden.
  - Startfehler-/Fehlerleiste in `index.html` (altes JS) zeigt Fehler auf Geräten an – Nutzer kann Foto schicken.

- Python-Heredocs in Git Bash: Sonderzeichen wie „·“ und Backslash-Escapes gehen kaputt → für solche Stellen das Edit-Werkzeug nehmen; Dateien mit `newline=''` lesen/schreiben (Zeilenenden erhalten). Danach nach `Ã`/`â€` suchen.
- `node` ist nicht installiert; JavaScript im Browser-Pane testen.
- `gh` ist nicht installiert; GitHub-Einstellungen über den eingebauten Browser (Nutzer meldet sich selbst an).
- Spielstand hängt am Ursprung der Seite: lokal geöffnete Release-Dateien teilen ihn nicht mit der Live-Seite.
