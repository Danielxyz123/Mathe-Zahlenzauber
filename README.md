# Zahlenzauber

Ein Mathe-Abenteuer für die Grundschule (Klasse 1–4). Kinder erschaffen einen
eigenen Zauberer, ziehen über eine Karte und besiegen Monster, indem sie
Rechenaufgaben lösen. Die Aufgaben passen sich automatisch dem Können des Kindes an.

Reines HTML, CSS und JavaScript: keine Frameworks, kein Build-Schritt, kein Server,
keine Bilddateien (alle Grafiken werden als SVG im Code gezeichnet).

## Funktionen

- **20 Aufgabenmodule** nach den KMK-Bildungsstandards Primarstufe: Zahlen & Rechnen,
  Raum & Form, Muster & Strukturen, Größen & Messen, Daten & Zufall, Sachaufgaben
  (z. B. Plus/Minus bis 10, 20, 100 und 1000, Einmaleins, Uhr, Geld, Längen,
  Formen, Zahlenfolgen, Strichlisten, Diagramme, Textaufgaben mit Vorlesen)
- **Adaptive Schwierigkeit:** Nach 4 richtigen Antworten in Folge geht es eine Stufe
  hoch, nach 2 Fehlern in Folge eine zurück. Schwache Module kommen häufiger dran.
- **4 Gebiete** auf der Karte (Zahlenwiese, Formenwald, Marktdorf, Wolkenburg),
  jedes mit eigenen Monstern und einem Boss, der das nächste Gebiet freischaltet
- **Avatar & Laden:** Haut, Haare, Frisur, Umhang, Hüte, Brillen, Muster – bezahlt
  mit verdienten Münzen
- **Tiere:** 8 Tierarten (Dino, Pferd, Spinne, Drache, Katze, Hund, Hai, Eule), die
  aus Eiern schlüpfen, wachsen und als Begleiter mitkämpfen
- **Zauberbuch:** Rang (vom Zauberlehrling bis zum Großmeister), Wochenübersicht,
  Lernstand je Modul und 26 Abzeichen
- **Tagesauftrag** und **Jahreszeiten-Events** (Herbst: „Blätterwirbel“,
  Winter: „Winterzauber“)
- **Elternbereich** (geschützt durch eine Malaufgabe): Klasse einstellen, Module an-
  und abschalten, Trefferquote je Modul sehen, Ton, Lernstand zurücksetzen, Profil löschen
- **Mehrere Profile** auf einem Gerät

## Starten

Am einfachsten über einen kleinen lokalen Webserver im Projektordner:

```bash
python -m http.server 8000
```

Dann im Browser <http://localhost:8000> öffnen.

`index.html` lässt sich auch direkt per Doppelklick öffnen. Die Schriften
(Fredoka, Nunito) kommen von Google Fonts; ohne Internet nimmt der Browser
Ersatzschriften, das Spiel funktioniert trotzdem.

### Als App (Android / iPhone)

Der Ordnerinhalt kann unverändert mit [Capacitor](https://capacitorjs.com/) verpackt
werden: Alles in den `www/`-Ordner des Capacitor-Projekts kopieren.

## Ordner

```
index.html          Grundgerüst: Bildschirme, Navigation, Reihenfolge der Dateien
css/                Design, eine Datei je Bereich (basis.css = Farben, Schriften, Knöpfe)
kern/
  engine.js         Aufgabenmodule, Lernstand, Schwierigkeit, Speicher, Andockpunkte
  balance.js        Alle Tempo-Werte: Lebenspunkte, Münzen, Erfahrung, Tierwachstum, Chancen
  ereignisse.js     Allgemeine Logik für Jahreszeiten-Events
  spielstand.js     Gemeinsamer Zustand, Profile, Stufen, Ränge, Abzeichen-Prüfung
  oberflaeche.js    Fenster, Hinweise, Ton, Vorlesen, Kopfzeile
  start.js          Navigation, Schnittstelle ZZ.ui für Erweiterungen, Spielbeginn
grafik/
  bild.js           Bilder für Aufgaben (Uhr, Geld, Zwanzigerfeld, Lineal …)
  kunst.js          Avatar, Monster, Landschaften, Münzen, Medaillen
daten/              Reine Spieldaten ohne Logik
  gebiete.js        Gebiete der Karte und ihre Monster
  laden.js          Artikel, Preise, Haut-/Haarfarben, Frisuren
  raenge.js         Ränge des Avatars
  abzeichen.js      Abzeichen
bildschirme/        Ein Bildschirm pro Datei
  profil.js  karte.js  kampf.js  laden.js  zauberbuch.js  tiere.js  eltern.js
tiere/
  _basis.js         Gemeinsames: Stufen, Ei, Mutterleib, Zeichenbausteine
  dino.js …         Eine Tierart pro Datei
modules/            Aufgabenmodule (eine Datei je Lehrplan-Bereich) + _vorlage.js
events/             Jahreszeiten-Events (herbst.js, winter.js)
extras/             Zusatzfunktionen (ueberraschungen.js)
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
| ein neues Gebiet oder Monster        | `daten/gebiete.js` (+ Landschaft in `grafik/kunst.js`) |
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
Alle Felder sind in `modules/_vorlage.js` beschrieben.

### Andockpunkte für Erweiterungen

`ZZ.bei('name', ctx => …)` hängt eigene Logik ein. Verfügbar sind
`kampfStart`, `arena`, `richtig`, `sieg` und `karte` (Details in `kern/engine.js`).
Hilfsfunktionen des Spiels stehen unter `ZZ.ui` bereit (overlay, toast, speichern, karte …).

## Speicher

Spielstände liegen im `localStorage` des Geräts (Schlüssel `zahlenzauber.v1`).
Es werden keine Daten an einen Server geschickt. Ältere Spielstände werden beim
Laden automatisch angepasst (`migriere` in `kern/spielstand.js`).
