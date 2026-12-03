# Zahlenzauber

Ein Mathe-Abenteuer für die Grundschule (Klasse 1–4). Kinder erschaffen einen
eigenen Zauberer, ziehen über eine Karte und besiegen Monster, indem sie
Rechenaufgaben lösen. Die Aufgaben passen sich automatisch dem Können des Kindes an.

Reines HTML, CSS und JavaScript: keine Frameworks, kein Build-Schritt, kein Server,
keine Bilddateien (alle Grafiken werden als SVG im Code gezeichnet).

## Funktionen

- **68 Aufgabenmodule für Klasse 1–4** nach den KMK-Bildungsstandards Primarstufe,
  mit den Themen, die in den gängigen Grundschul-Mathebüchern vorkommen
  (Übersicht unten). Beim Anlegen eines Profils wird die Klasse gewählt; passende
  Module sind dann automatisch aktiv. Viele Module passen den Zahlenraum der Klasse an
  (Klasse 1 bis 20, Klasse 2 bis 100, Klasse 3 bis 1000, Klasse 4 bis 1 000 000).
- **Adaptive Schwierigkeit** (`kern/engine.js`, Werte in `ANPASSUNG`): Ziel ist, dass das
  Kind etwa 3 von 4 Aufgaben schafft – nicht zu leicht, nicht zu schwer.
  - *Einstufung:* Jedes Modul startet passend zur Klasse (Klasse 3 beginnt z. B. bei
    „Plus und Minus bis 100“ auf Stufe 2). Bis zum ersten Fehler reichen 2 richtige in Folge
    für die nächste Stufe, so findet das Spiel schnell das richtige Niveau.
  - *Gleitendes Fenster:* Von den letzten 5 Antworten 4 richtig → Stufe hoch, höchstens 2
    richtig oder 2 Fehler in Folge → Stufe runter. Ein einzelner Ausrutscher wirft niemanden zurück.
  - *Tempo:* 3 schnelle richtige Antworten in Folge (schneller als sonst üblich) → früher hoch.
  - *Bremse:* Nach einem Abstieg braucht der Wiederaufstieg eine richtige Antwort mehr (kein Hin und Her).
  - *Frustschutz:* Nach 2 Fehlern in Folge (egal in welchem Modul) kommt eine sichere
    Aufgabe aus einem gut beherrschten Modul, eine Stufe leichter.
  - *Fluss:* Liegt die Trefferquote der letzten 10 Aufgaben unter 65 %, kommen öfter starke
    Module; über 90 % öfter schwache und neue. Ab 5 richtigen in Folge gibt es manchmal eine
    knifflige Bonusaufgabe eine Stufe höher – gelöst, steigt das Modul sofort auf.
  - *Auffrischen:* Nach 3 Wochen Pause beginnt ein Modul eine Stufe tiefer und steigt schnell wieder auf.
  - *Abwechslung:* Die letzten 3 Module werden gemieden, dieselbe Aufgabe kommt nicht kurz
    hintereinander, und ab und zu gibt es zur Abwechslung eine Aufgabe aus einer leichteren Stufe.
  - Module können pro Klasse eine Höchststufe haben (`stufenFuer: { 1: 2 }`), z. B. kein
    Mal und Geteilt in Klasse 1. Module, die ihren Zahlenraum selbst an die Klasse anpassen,
    tragen `skaliert: true` und starten höchstens eine Stufe höher.
- **Für Leseanfänger (Klasse 1):** Jede Aufgabe wird automatisch vorgelesen (Elternbereich:
  „Aufgaben vorlesen“ automatisch / immer / nie). Lesefreie Module (`lesefrei: true`) zeigen
  Bilder statt Text, bringen einen natürlichen Sprechtext mit (`sprich`) und haben große Bild-Antworten.
- **Quartale im Schuljahr** (`daten/lehrplan.js`): Neue Themen kommen im Lauf des Jahres
  dazu (z. B. Klasse 2: Einmaleins ab dem 2., Geteilt ab dem 3. Quartal), und neue Themen
  der eigenen Klasse öffnen ihre Stufen schrittweise. Das Quartal läuft automatisch nach Datum
  (Aug–Okt 1., Nov–Jan 2., Feb–Apr 3., Mai–Jul 4.) oder wird beim Profil bzw. im
  Elternbereich fest eingestellt, z. B. „Klasse 4, 2. Quartal“.
- **„Zu schwer“-Knopf** in jeder Aufgabe: Lösung wird gezeigt, kein Herz geht verloren,
  das Modul geht eine Stufe runter und eine leichtere Aufgabe folgt (höchstens 3-mal pro
  Kampf, `balance.kampf.zuSchwerProKampf`). Die Aufgabe wird als Rückmeldung gemerkt.
- **Rückmeldungen** im Elternbereich: alle „Zu schwer“-Aufgaben nach Modul, eigene Anmerkung,
  „Per E-Mail senden“ öffnet eine fertige E-Mail (ohne Namen des Kindes) an die Adresse in
  `daten/kontakt.js`.
- **Zauberwesen** (`daten/wesen.js`, `grafik/wesen.js`, `extras/zauberwesen.js`): 12 eigene
  Sammelwesen mit je 3 Formen in 7 Elementen. Das aktive Wesen kämpft mit, sammelt Kraft durch
  richtige Antworten und Siege und entwickelt sich mit genug Kraft und besiegten Bossen
  (`balance.wesen`: Form 2 ab 50 Kraft + 1 Boss, Form 3 ab 150 Kraft + 2 Bosse). Wilde Wesen
  tauchen nur nach fehlerfreien Siegen auf (20 %); Sammelbuch im Tier-Bildschirm.
- **Elternkonto** (freiwillig, `kern/konto.js`, Supabase): Anmeldung mit E-Mail und Passwort,
  der Spielstand aller Kinder wird automatisch zwischen Geräten abgeglichen (siehe unten).
- **8 Gebiete** auf der Karte (Zahlenwiese, Formenwald, Marktdorf, Wolkenburg, Kristallhöhle, Korallenriff, Feuerberg, Sternenturm),
  jedes mit eigenen Monstern und einem Boss, der das nächste Gebiet freischaltet
- **Avatar:** Mädchen oder Junge, 10 Hauttöne, 12 Frisuren, 13 Haarfarben, Augenfarbe, Mund,
  Sommersprossen, Haarschmuck (`grafik/avatar.js`, Editor `grafik/avatar-editor.js`). Eltern können das
  Aussehen im Elternbereich und im Elternportal ändern.
- **Laden:** Umhänge, Hüte, Brillen, Muster, Zauberfarben – bezahlt mit verdienten Münzen
- **Tiere:** 8 Tierarten (Dino, Pferd, Spinne, Drache, Katze, Hund, Hai, Eule), die
  aus Eiern schlüpfen, wachsen und als Begleiter mitkämpfen
- **Zauberbuch:** Rang (vom Zauberlehrling bis zum Großmeister), Wochenübersicht,
  Lernstand je Modul und 30 Abzeichen
- **Tagesauftrag** und **Jahreszeiten-Events** (Herbst: „Blätterwirbel“,
  Winter: „Winterzauber“)
- **Elternbereich** (geschützt durch eine Malaufgabe): Klasse und Quartal einstellen, Module
  an- und abschalten, Trefferquote und „Zu schwer“-Meldungen je Modul sehen, Rückmeldungen
  senden, Ton, Lernstand zurücksetzen, Profil löschen
- **Mehrere Profile** auf einem Gerät; bei mehreren Kindern startet das Spiel mit „Wer spielt heute?“

## Aufgabenmodule

In Klammern: Klassen, für die das Modul automatisch aktiv ist. 🔊 = fast ohne Lesen (Bilder, wird vorgelesen). Im Elternbereich lässt
sich jedes Modul zusätzlich an- oder abschalten.

| Bereich | Module |
|---|---|
| Zahlen & Rechnen | 🔊 Zählen (1) · 🔊 Wo sind mehr? (1) · 🔊 Zahl und Menge (1) · 🔊 Rechnen mit Bildern (1) · 🔊 Froschsprünge (1, 2) · 🔊 Gerecht teilen (1, 2) · 🔊 Rechendreiecke (1–3) · 🔊 Rechenketten (1–4) · Plus bis 10 (1) · Minus bis 10 (1) · Mengen auf einen Blick (1) · Zahlen zerlegen (1) · Plus und Minus bis 20 (1, 2) · Größer, kleiner, gleich (1, 2) · Nachbarzahlen (1, 2) · Zehner und Einer (1, 2) · Verdoppeln und Halbieren (1, 2) · Tausch- und Umkehraufgaben (1, 2) · Gerade und ungerade Zahlen (2) · Plus und Minus bis 100 (2, 3) · Das Einmaleins (2, 3) · Geteilt durch (2, 3) · Zahlenstrahl (1–4) · Zahlenmauern (1–4) · Rechnen bis 1000 (3, 4) · Stellenwerttafel (3, 4) · Runden (3, 4) · Große Zahlen vergleichen (3, 4) · Mal und geteilt mit großen Zahlen (3, 4) · Teilen mit Rest (3, 4) · Schriftlich addieren (3, 4) · Schriftlich subtrahieren (3, 4) · Überschlagen (3, 4) · Punkt vor Strich und Klammern (3, 4) · Teiler und Vielfache (3, 4) · Schriftlich multiplizieren (4) · Schriftlich dividieren (4) |
| Raum & Form | Formen erkennen (1, 2) · Links, rechts, oben, unten (1) · Geometrische Körper (1–4) · Achsensymmetrie (2–4) · Würfelgebäude (2–4) · Fläche und Umfang (3, 4) · Würfelnetze (3, 4) · Planquadrate und Wege (3, 4) |
| Muster & Strukturen | Formenmuster fortsetzen (1) · Zahlenfolgen (1–3) · Zahlenrätsel (2–4) · Zahlenfolgen für Profis (3, 4) · Tabellen fortsetzen (3, 4) |
| Größen & Messen | 🔊 Länger oder kürzer (1) · Geld zählen (1, 2) · Uhrzeit lesen (1, 2) · Kalender (1–3) · Längen messen (2, 3) · Zeitspannen und Zeit umrechnen (2–4) · Rechnen mit Geld (2–4) · Größen schätzen (2–4) · Gewichte: g, kg und t (3, 4) · Hohlmaße: Liter und Milliliter (3, 4) · Längen: mm, cm, m und km (3, 4) |
| Daten & Zufall | Strichlisten lesen (1, 2) · Diagramme lesen (2, 3) · Wahrscheinlichkeit (2–4) · Wie viele Möglichkeiten? (2–4) · Tabellen und Diagramme (2–4) |
| Sachaufgaben | Sachaufgaben (1–3) · Sachaufgaben für Profis (3, 4) |

## Starten

Am einfachsten über einen kleinen lokalen Webserver im Projektordner:

```bash
python -m http.server 8000
```

Dann im Browser <http://localhost:8000> öffnen.

### Automatische Tests

Server wie oben starten und <http://localhost:8000/tests/> öffnen. Die Seite
prüft Engine, alle Aufgabenmodule (jede Klasse und Stufe), Lernstand, Training,
Lernzeiten, Konto-Abgleich und das Spiel selbst (mit nachgemachtem Server, ohne
Internet). Der Spielstand im Browser bleibt erhalten. Neue Testdatei: in
`tests/lader.js` bei `TESTDATEIEN` eintragen.

Bei jedem Push prüft GitHub automatisch (`.github/workflows/pruefen.yml`):
Code-Prüfung mit ESLint (verbietet, was Safari 15 nicht kann) und alle Tests in
einem unsichtbaren Chromium. Lokal mit Node genauso:

```bash
npm install
npx playwright install chromium
npm run lint
npm test
```

Das Spiel selbst braucht keine Pakete; `package.json` ist nur für diese Werkzeuge.

`index.html` lässt sich auch direkt per Doppelklick öffnen. Die Schriften
(Fredoka, Nunito) kommen von Google Fonts; ohne Internet nimmt der Browser
Ersatzschriften, das Spiel funktioniert trotzdem.

### Als einzelne Datei verschicken

```bash
python tools/einzeldatei.py                       # -> release/zahlenzauber.html
python tools/einzeldatei.py zahlenzauber_V3.html  # -> release/zahlenzauber_V3.html
```

Das Skript bettet alle CSS- und JavaScript-Dateien in eine einzige Datei ein
(rund 360 KB). Sie läuft per Doppelklick ohne Server
und kann per E-Mail oder Messenger verschickt werden. Nach jeder Änderung am Spiel
das Skript neu ausführen und die neue Datei mit committen, damit der Release-Stand zum Code passt.

Hinweise:
- **Spielstand über Versionen hinweg:** Der Browser verbindet den Spielstand mit Ort und
  Namen der Datei. Damit eine neue Version (z. B. `_V3`) weiterspielt, im Elternbereich
  einmal eine **Speicherdatei anlegen** (Chrome/Edge am Computer). Jeder Fortschritt
  landet dann automatisch dort. In der neuen Version auf dem Startbildschirm
  **Speicherdatei öffnen** wählen – fertig, ab dann speichert auch sie in dieselbe Datei.
  In anderen Browsern: vorher im Elternbereich sichern und in der neuen Datei wieder laden.
- Am Computer (Chrome, Edge, Firefox) und auf Android (Datei in Chrome öffnen)
  klappt das gut. Die Vorschau in Mail-, WhatsApp- oder Dateien-Apps führt das Spiel
  meist nicht aus, auf dem iPhone ist ein Link auf eine Web-Adresse besser.

### Als App auf iPhone und Android (empfohlen)

Zahlenzauber ist eine installierbare Web-App (PWA: `manifest.webmanifest`, `sw.js`,
Symbole in `bilder/`). Über eine feste Web-Adresse, z. B. GitHub Pages, gilt:

- **iPhone/iPad:** Adresse in Safari öffnen → *Teilen* → *Zum Home-Bildschirm*.
- **Android:** Adresse in Chrome öffnen → *⋮* → *App installieren* (bzw. *Zum Startbildschirm hinzufügen*).
- Danach startet das Spiel wie eine App, auch **offline** (der Service Worker lädt mit
  Internet immer die neueste Version, ohne Internet die zuletzt geladene).
- Der **Spielstand bleibt bei neuen Versionen erhalten**, weil die Adresse gleich bleibt.
  Als App vom Home-Bildschirm räumt auch das iPhone den Speicher nicht auf (in einem normalen
  Safari-Tab kann iOS Daten nach einigen Tagen ohne Nutzung löschen).
- Der Elternbereich zeigt auf dem Handy an, ob das Spiel schon als App läuft.

**Veröffentlichen mit GitHub Pages:** Im Repository unter *Settings → Pages* als Quelle
„Deploy from a branch“, Branch `main`, Ordner `/ (root)` wählen. Nach jedem Push auf `main`
ist die neue Version nach ein bis zwei Minuten online. Die leere Datei `.nojekyll` muss
bleiben, sonst liefert GitHub Dateien wie `tiere/_basis.js` nicht aus.
Neue App-Symbole: `python tools/symbole.py` (benötigt Pillow).

Alternativ kann der Ordnerinhalt mit [Capacitor](https://capacitorjs.com/) als echte
App verpackt werden: Alles in den `www/`-Ordner des Capacitor-Projekts kopieren.

## Ordner

```
index.html          Grundgerüst: Bildschirme, Navigation, Reihenfolge der Dateien
tests/              Automatische Tests (im Browser: /tests/)
manifest.webmanifest, sw.js   Installierbare App (Home-Bildschirm) und Offline-Modus
bilder/             App-Symbole (von tools/symbole.py erzeugt)
css/                Design, eine Datei je Bereich (basis.css = Farben, Schriften, Knöpfe,
                    aufgaben.css = Tabellen und Textfragen in Aufgaben)
kern/
  engine.js         Aufgabenmodule, Lernstand, Schwierigkeit, Speicher, Andockpunkte
  balance.js        Alle Tempo-Werte: Lebenspunkte, Münzen, Erfahrung, Tierwachstum, Chancen
  ereignisse.js     Allgemeine Logik für Jahreszeiten-Events
  spielstand.js     Gemeinsamer Zustand, Profile, Stufen, Ränge, Abzeichen-Prüfung
  oberflaeche.js    Fenster, Hinweise, Ton, Vorlesen, Kopfzeile
  sicherung.js      Spielstand als Datei sichern und laden, Speicher-Status
  start.js          Navigation, Schnittstelle ZZ.ui für Erweiterungen, Spielbeginn
grafik/
  bild.js           Bilder für Aufgaben (Uhr, Geld, Zwanzigerfeld, Lineal …)
  bild-objekte.js   Bilder ohne Lesen: Gegenstände in Fünfergruppen, Froschsprünge, Rechendreieck,
                    Rechenkette, Stifte, Teilen
  bild-erweitert.js Weitere Bilder (Zahlenstrahl, Zahlenmauer, Stellentafel, Körper,
                    Würfelgebäude, Kästchengitter, Dose, Messbecher, Tabellen …)
  kunst.js          Avatar-Körper, Monster, Landschaften, Münzen, Medaillen
  avatar.js         Kopf, Gesicht, Frisuren, Haarschmuck des Kindes (ZZ.aussehen)
  avatar-editor.js  Auswahl-Oberfläche fürs Aussehen (Spiel, Elternbereich, Elternportal)
  wesen.js          Baukasten für die Zauberwesen (Körper, Ohren, Schwanz, Extras)
daten/              Reine Spieldaten ohne Logik
  welten/           Eine Datei pro Welt (Monster, Lebenspunkte, Landschaft); _basis.js = Anmeldung
  laden.js          Artikel, Preise, Haut-/Haarfarben, Frisuren
  raenge.js         Ränge des Avatars
  abzeichen.js      Abzeichen
  wesen.js          Zauberwesen: Elemente, Namen, Farben und Teile je Form, Fundorte
  lehrplan.js       Ab welchem Quartal ein Modul in einer Klasse dran ist
  kontakt.js        E-Mail-Adresse für Rückmeldungen
bildschirme/        Ein Bildschirm pro Datei
  profil.js  karte.js  kampf.js  laden.js  zauberbuch.js  tiere.js  eltern.js
tiere/
  _basis.js         Gemeinsames: Stufen, Ei, Mutterleib, Zeichenbausteine
  dino.js …         Eine Tierart pro Datei
modules/            Aufgabenmodule + _vorlage.js
  zahlen.js, zahlen-start.js, zahlenraum.js, rechnen-gross.js   Zahlen & Rechnen
  formen-muster.js, geometrie.js                                Raum & Form, Muster
  groessen.js, groessen-mehr.js                                 Größen & Messen
  daten-sach.js, muster-daten.js, sachaufgaben-gross.js         Daten, Muster, Sachaufgaben
  lesefrei.js       Aufgaben fast ohne Lesen (Bilder + Vorlesen), vor allem Klasse 1
events/             Jahreszeiten-Events (herbst.js, winter.js)
extras/             Zusatzfunktionen (ueberraschungen.js, zauberwesen.js)
tools/
  einzeldatei.py    Baut das Spiel als eine HTML-Datei nach release/
  symbole.py        Erzeugt die App-Symbole in bilder/
release/
  zahlenzauber.html Fertige Einzeldatei zum Verschicken (von tools/einzeldatei.py erzeugt)
```

Die Reihenfolge der `<script>`-Zeilen in `index.html` ist wichtig: erst der Kern,
dann Grafik, Tiere, Daten, Module, Events und Extras, zuletzt Spielstand,
Oberfläche, Bildschirme und `kern/start.js`.

## Was ändere ich wo?

| Ich möchte …                         | Datei |
|--------------------------------------|-------|
| das Tempo/die Schwierigkeit anpassen | `kern/balance.js` |
| ein neues Aufgabenmodul              | `modules/_vorlage.js` kopieren + in `index.html` eintragen |
| einen Artikel im Laden ergänzen      | `daten/laden.js` (Zeichnung in `grafik/kunst.js` oder per `ZZ.item`) |
| eine neue Welt oder Monster          | neue Datei in `daten/welten/` (Vorlage: eine vorhandene Welt) + Zeile in `index.html` |
| eine neue Tierart                    | `tiere/dino.js` kopieren + in `index.html` eintragen |
| ein neues Event (Ostern, Halloween)  | `events/herbst.js` kopieren + in `index.html` eintragen |
| ein neues Abzeichen                  | `daten/abzeichen.js` oder `ZZ.abzeichen({...})` in einer Erweiterung |
| das Aussehen eines Bildschirms       | passende Datei in `css/` |
| eine neue Spielfunktion              | neue Datei in `extras/`, mit `ZZ.bei('andockpunkt', ctx => …)` einhängen |

## Aufbau des Codes

Jede Datei ist in sich abgeschlossen. Gemeinsamer Zustand liegt in `ZZ.spiel.zustand`
(`P` = aktives Profil, `kampf`, `D` = alle Daten). Funktionen anderer Dateien werden
über `ZZ.spiel` aufgerufen, Spieldaten über `ZZ.welt`, Tempo-Werte über `ZZ.balance`.

### Aufgabenmodul anmelden

```js
ZZ.modul({
  id: 'mein-modul', titel: 'Mein Modul', klassen: [2, 3], bereich: 'zahlen',
  stufen: 3,
  erzeuge(stufe, ctx) {
    const a = ctx.h.zufall(1, 10), b = ctx.h.zufall(1, 10);
    return { frage: a + ' + ' + b + ' = ☐', antwort: a + b, erklaerung: a + ' + ' + b + ' = ' + (a + b) };
  }
});
```

Fehlerhafte Module werden abgelehnt und im Elternbereich angezeigt (`ZZ.fehler`).
Alle Felder sind in `modules/_vorlage.js` beschrieben. Module für mehrere Klassen
können über `ctx.klasse` den Zahlenraum anpassen (Beispiel: `modules/zahlenraum.js`).
Antworten im Zahlenfeld sind ganze Zahlen mit höchstens 7 Ziffern. Kommazahlen (z. B. Euro)
gehen mit `komma: true` – dann hat das Zahlenfeld eine Komma-Taste, und 2,5 und 2,50 zählen
gleich. Text oder Uhrzeiten werden als Auswahl (`typ: 'auswahl'`) gestellt.
`ctx.quartal` (1–4) sagt, wo im Schuljahr das Kind gerade ist.

### Andockpunkte für Erweiterungen

`ZZ.bei('name', ctx => …)` hängt eigene Logik ein. Verfügbar sind
`kampfStart`, `arena`, `richtig`, `sieg` und `karte` (Details in `kern/engine.js`).
Hilfsfunktionen des Spiels stehen unter `ZZ.ui` bereit (overlay, toast, speichern, karte …).

## Plus, Elternportal und Verwaltung

- **Elternportal** `eltern.html`: Anmeldung mit dem Elternkonto; zeigt zuerst pro Kind eine kleine Übersichtskarte (Aufgaben und Tage der letzten Woche, zuletzt gespielt, bei Plus Spielstatus und Lernstand); ein Klick öffnet die ganze Auswertung (letzte 7 Tage, Stärken, Übungsbedarf), das Aussehen der Kinder lässt sich ändern, Kinder lassen sich löschen. Mit **Plus**: Wochenplan (ganzer Tag / von–bis / spielfrei), Lernzeit pro Tag (Standard 20 Min.), Ankündigung vor dem Ende (Standard 5 Min. vorher), Höchstzeit in Laden/Tieren/Avatar am Stück (Standard 2 Min., danach nur Rechnen), „Jetzt sperren“, „30 Min. / 1 Std. freigeben“. Das Spiel übernimmt Änderungen innerhalb von etwa 2 Minuten, aber nie mitten in einem Kampf.
- **Lernstand (Plus)**: Einschätzung zum Lehrplan der Klasse/des Quartals. Gemessen wird die erreichte Schwierigkeitsstufe (nicht die Trefferquote – das Spiel hält sie absichtlich bei etwa 75 %). Abdeckung der fälligen Themen, Bereiche, Entwicklung der letzten 2 Wochen, Empfehlungen, alle Themen im Detail (`kern/lernstand.js`, Schwellen in `GRENZEN`).
- **Trainingsmission (Plus)**: Eltern klicken bei einer Schwäche „Trainieren lassen“ (oder lassen die Automatik wählen). Das Kind sieht auf der Karte die Trainingsmission: kurzer Kampf nur mit diesen Themen, Extra-Münzen; ist das Ziel erreicht, endet der Auftrag von selbst. Optional: jeden Tag zuerst die Mission, oder 20 % Trainingsaufgaben in normalen Kämpfen (`kern/training.js`, Werte in `KONFIG`).
- **Verwaltung** `admin.html` (nicht verlinkt): Konten, Aktivität der letzten 30 Tage, Plus freischalten/beenden, Protokoll. Zugriff nur für Konten in der Tabelle `admins`. Zusätzlich ist ein zweiter Faktor Pflicht (Authenticator-App, wird beim ersten Öffnen eingerichtet).
- **Einrichtung:** `supabase/plus.sql` im Supabase SQL Editor ausführen, dann das eigene Konto als Admin eintragen (Befehl steht oben in der Datei).

## Speicher und Sicherung

Spielstände liegen im `localStorage` des Browsers (Schlüssel `zahlenzauber.v1`), alle
Profile zusammen unter diesem einen Schlüssel. Ohne Elternkonto werden keine Daten an
einen Server geschickt. Gespeichert wird laufend, z. B. nach jeder Antwort. Ältere Spielstände werden
beim Laden automatisch angepasst: Jedes Profil trägt eine Versionsnummer, `kern/schema.js`
beschreibt alle Felder und baut alte Stände Schritt für Schritt um (getestet in `tests/schema.test.js`).

**Speicherdatei** (`kern/sicherung.js`, Chrome/Edge am Computer, File System Access API):
- *Elternbereich → Speicherdatei anlegen* wählt eine Datei; danach wird jeder Spielstand
  kurz nach dem Speichern auch dorthin geschrieben (gleiches Format wie die Sicherung).
- *Speicherdatei öffnen* (Startbildschirm, Elternbereich) lädt die Datei und speichert ab
  dann dorthin – so spielt jede neue Version mit demselben Stand weiter.
- Der Dateizugriff wird in IndexedDB gemerkt. Nach dem Neuladen fragt der Browser beim
  ersten Tippen einmal nach der Erlaubnis (oder über den Knopf im Elternbereich).
- Schutz vor Überschreiben: Jeder Stand trägt einen Zeitstempel (`gespeichertAm`). Vor jedem
  Schreiben wird die Datei gelesen; ist sie neuer (eine andere Version hat weitergespielt),
  wird sie geladen statt überschrieben.

**Elternkonto** (`kern/konto.js`, Supabase, Tabelle `spielstaende`: ein Datensatz pro Familie):
- Abgleich kurz nach jedem Speichern, beim Start und beim Zurückkehren in die App.
- Zusammengeführt wird **pro Kind**: Der zuletzt abgeglichene Stand jedes Profils liegt in
  `localStorage['zahlenzauber.abgleichBasis']`. Nur hier geändert → behalten, nur im Konto
  geändert → übernehmen, auf beiden Geräten geändert (dasselbe Kind) → mehr Aufgaben gewinnt.
  Neue Kinder kommen dazu, auf einem Gerät gelöschte verschwinden überall.
- Hochladen nur, wenn der Server-Stand noch der erwartete ist (`stand=eq.…`); sonst neu abgleichen.
- Das gerade spielende Kind wird nur auf der Karte oder in der Kinderauswahl ausgetauscht,
  nie im Kampf oder bei offenem Fenster. Eltern werden nicht gefragt.

**Sichern und Laden** (`kern/sicherung.js`):
- *Elternbereich → Spielstand sichern* lädt alle Profile als Datei
  `zahlenzauber-spielstand-JJJJ-MM-TT.json` herunter. Auf iPhone/iPad öffnet sich
  stattdessen das Teilen-Menü („In Dateien sichern“).
- *Spielstand laden* gibt es im Elternbereich und auf dem Startbildschirm
  („Spielstand aus Datei laden“), damit man auf einem neuen Gerät ohne Profil laden kann.
  Vor dem Laden zeigt das Spiel, welche Profile in der Datei sind, und fragt nach.
  Der Spielstand des Geräts wird dabei vollständig ersetzt.
- Die Datei wird vor dem Laden geprüft: falsches Format, Dateien anderer Spiele,
  neuere Versionen, doppelte oder namenlose Profile werden mit einer Meldung abgelehnt.
  Fehlende Felder bekommen Standardwerte, damit das Spiel sicher startet.
- Dateiaufbau: `{ "app": "zahlenzauber", "format": 1, "exportiert": "…", "daten": { … } }`.
  Ändert sich der Aufbau, `FORMAT` in `kern/sicherung.js` erhöhen und die Umstellung
  in `kern/schema.js` ergänzen (Profilaufbau: dort `VERSION` erhöhen und einen Schritt anhängen).
- Der Elternbereich zeigt, wann zuletzt gesichert wurde (Erinnerung nach 30 Tagen), und
  bittet den Browser, die Daten dauerhaft aufzubewahren (`navigator.storage.persist()`).
- Schlägt das Speichern fehl (Speicher voll, privates Fenster), erscheint ein Hinweis im
  Spiel und eine Warnung im Elternbereich.
