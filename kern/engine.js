/* =====================================================================
   ZAHLENZAUBER – Engine
   Die Engine kennt keine einzelnen Aufgaben. Jede Aufgabe ist ein Modul,
   das sich mit ZZ.modul({...}) anmeldet (siehe modules/_vorlage.js).
   ===================================================================== */
window.ZZ = (function () {
  'use strict';

  /* Lehrplan-Bereiche nach den KMK-Bildungsstandards Primarstufe */
  const BEREICHE = {
    zahlen:   { name: 'Zahlen & Rechnen',      kurz: 'Zahlen' },
    raum:     { name: 'Raum & Form',           kurz: 'Formen' },
    muster:   { name: 'Muster & Strukturen',   kurz: 'Muster' },
    groessen: { name: 'Größen & Messen',       kurz: 'Größen' },
    daten:    { name: 'Daten & Zufall',        kurz: 'Daten' },
    sach:     { name: 'Sachaufgaben',          kurz: 'Sachaufgaben' }
  };
  const TYPEN = ['eingabe', 'auswahl'];

  const module = [];
  const fehler = [];

  /* ---------- Modul anmelden ---------- */
  function modul(def) {
    const p = [];
    if (!def || typeof def !== 'object') p.push('kein Objekt');
    else {
      if (!def.id) p.push('id fehlt');
      if (!def.titel) p.push('titel fehlt');
      if (!Array.isArray(def.klassen) || !def.klassen.length) p.push('klassen fehlt');
      if (!BEREICHE[def.bereich]) p.push('unbekannter bereich "' + def.bereich + '"');
      if (typeof def.erzeuge !== 'function') p.push('erzeuge() fehlt');
      if (def.typ && TYPEN.indexOf(def.typ) < 0) p.push('unbekannter typ "' + def.typ + '"');
      if (module.some(m => m.id === def.id)) p.push('id doppelt');
    }
    if (p.length) {
      fehler.push((def && def.id || '?') + ': ' + p.join(', '));
      console.warn('[Zahlenzauber] Modul abgelehnt:', def && def.id, p);
      return;
    }
    module.push(Object.assign({
      thema: def.titel,
      typ: 'eingabe',
      stufen: 3,
      tags: [],
      beschreibung: ''
    }, def));
  }

  /* ---------- Hilfsfunktionen für Module ---------- */
  const h = {
    zufall(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    wahl(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    mische(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    /* Antwortmöglichkeiten rund um die richtige Zahl */
    zahlOptionen(richtig, anzahl, min, max, streuung) {
      const s = new Set([richtig]);
      const st = streuung || 3;
      let versuche = 0;
      while (s.size < anzahl && versuche++ < 200) {
        const z = richtig + h.zufall(-st, st);
        if (z >= min && z <= max) s.add(z);
      }
      return h.mische(Array.from(s));
    },
    name() { return h.wahl(['Mia', 'Ben', 'Emma', 'Paul', 'Lina', 'Noah', 'Ida', 'Finn', 'Ella', 'Leo', 'Mats', 'Emil', 'Lotta', 'Ali', 'Aylin', 'Jonas']); }
  };

  /* ---------- Speicher (pro Gerät) ---------- */
  const KEY = 'zahlenzauber.v1';
  let daten = { profile: [], aktiv: null };
  function laden() {
    try { const r = localStorage.getItem(KEY); if (r) daten = JSON.parse(r); } catch (e) { /* ohne Speicher weiter */ }
    if (!daten.profile) daten.profile = [];
    return daten;
  }
  /* Gibt true zurück, wenn gespeichert wurde. Bei false (Speicher voll, gesperrt, privates Fenster)
     merkt sich die Engine den Fehler, damit Spiel und Elternbereich darauf hinweisen können. */
  let speicherFehler = false;
  function speichern() {
    try { localStorage.setItem(KEY, JSON.stringify(daten)); speicherFehler = false; return true; }
    catch (e) { speicherFehler = true; console.warn('[Zahlenzauber] Speichern fehlgeschlagen', e); return false; }
  }

  /* ---------- Welche Module passen zu einem Profil? ---------- */
  function modulAktiv(profil, m) {
    const ov = (profil.modulWahl || {})[m.id];
    if (ov === true) return true;
    if (ov === false) return false;
    return m.klassen.indexOf(profil.klasse) >= 0;
  }
  function aktiveModule(profil, bereiche) {
    let liste = module.filter(m => modulAktiv(profil, m));
    if (bereiche && bereiche.length) {
      const b = liste.filter(m => bereiche.indexOf(m.bereich) >= 0);
      if (b.length) liste = b;
    }
    return liste;
  }

  /* ---------- Lernstand und Schwierigkeit ----------
     Ziel: Das Kind schafft ungefähr 3 von 4 Aufgaben – genug Erfolg, um dranzubleiben,
     genug Herausforderung, um sich nicht zu langweilen.
       1. Einstufung   Start nach Klasse (Klasse 3 beginnt bei „Plus und Minus bis 100“ nicht bei Stufe 1).
                       Bis zum ersten Fehler reichen 2 richtige in Folge für die nächste Stufe.
       2. Fenster      Auf- und Abstieg nach den letzten 5 Antworten statt starrer Serien:
                       ein einzelner Ausrutscher wirft niemanden zurück.
       3. Tempo        Wer schnell und richtig antwortet, steigt früher auf.
       4. Bremse       Wer gerade abgestiegen ist, braucht eine richtige Antwort mehr für den Wiederaufstieg.
       5. Frustschutz  Nach 2 Fehlern hintereinander (egal in welchem Modul) kommt eine sichere Aufgabe
                       aus einem gut beherrschten Modul, eine Stufe leichter.
       6. Fluss        Trefferquote der letzten 10 Aufgaben unter 65 %: öfter starke Module.
                       Über 90 %: öfter schwache und neue Module, ab und zu eine knifflige Bonusaufgabe.
       7. Auffrischen  Nach 3 Wochen Pause eine Stufe tiefer, mit schneller Einstufung zurück nach oben.
       8. Abwechslung  Die letzten 3 Module werden gemieden, dieselbe Aufgabe kommt nicht kurz hintereinander,
                       und ab und zu gibt es eine Aufgabe aus einer leichteren Stufe (zählt nicht für die Stufe). */
  const ANPASSUNG = {
    fenster: 5, aufBei: 4, abBei: 2,      // von den letzten 5: ≥ 4 richtig → hoch, ≤ 2 richtig → runter
    einstufungSerie: 2,                   // während der Einstufung reichen 2 richtige in Folge
    schnellSerie: 3,                      // 3 schnelle richtige in Folge → hoch
    schnellAnteil: 0.6,                   // schnell = unter 60 % der üblichen Zeit des Kindes in diesem Modul
    fehlerFolge: 2,                       // 2 Fehler in Folge im Modul → runter
    frustAb: 2,                           // 2 Fehler in Folge insgesamt → nächste Aufgabe sicher
    flussZiel: [0.65, 0.9], flussFenster: 10,
    kniffligAb: 5, kniffligChance: 0.35,  // ab 5 richtigen in Folge manchmal eine Aufgabe eine Stufe höher
    wiederholung: 0.12,                   // so oft eine Aufgabe aus einer leichteren Stufe zur Abwechslung
    pauseTage: 21
  };

  /* Höchste Stufe eines Moduls für eine Klasse (stufenFuer: { 1: 2 } = Klasse 1 nur bis Stufe 2) */
  function maxStufe(m, klasse) {
    const f = m.stufenFuer && m.stufenFuer[klasse];
    return Math.max(1, Math.min(m.stufen, f || m.stufen));
  }
  /* Startstufe: je Klasse über der ersten Klasse des Moduls eine Stufe höher.
     Module, die ihren Zahlenraum selbst an die Klasse anpassen (skaliert: true), höchstens eine Stufe höher. */
  function startStufe(m, klasse) {
    const min = Math.min.apply(null, m.klassen);
    if (!klasse || klasse <= min || m.klassen.indexOf(klasse) < 0) return 1;
    return Math.min(maxStufe(m, klasse), 1 + Math.min(klasse - min, m.skaliert ? 1 : 9));
  }

  function stand(profil, id) {
    profil.stand = profil.stand || {};
    let s = profil.stand[id];
    const m = module.find(x => x.id === id);
    if (!s) s = profil.stand[id] = { stufe: m ? startStufe(m, profil.klasse) : 1, richtig: 0, falsch: 0, serie: 0, fehlerSerie: 0, zuletzt: 0, einstufung: true, verlauf: [] };
    if (!Array.isArray(s.verlauf)) {      // älterer Spielstand: ergänzen und, falls kaum geübt, richtig einstufen
      s.verlauf = [];
      const n = s.richtig + s.falsch;
      s.einstufung = n < 3;
      if (m && n < 3) s.stufe = Math.max(s.stufe, startStufe(m, profil.klasse));
    }
    if (m && s.stufe > maxStufe(m, profil.klasse)) s.stufe = maxStufe(m, profil.klasse);
    return s;
  }

  /* Wie läuft es gerade insgesamt (alle Module)? */
  function fluss(profil) {
    if (!profil.fluss || !Array.isArray(profil.fluss.verlauf)) profil.fluss = { verlauf: [], fehler: 0, serie: 0 };
    return profil.fluss;
  }
  const anteil = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
  /* Trefferquote eines Moduls: die letzten Antworten zählen mehr als alles davor */
  function quoteVon(s) {
    const n = s.richtig + s.falsch, gesamt = n ? s.richtig / n : null, frisch = anteil(s.verlauf || []);
    if (frisch === null) return gesamt;
    return gesamt === null ? frisch : frisch * 0.7 + gesamt * 0.3;
  }

  /* Adaptive Auswahl, nie zweimal dasselbe Modul hintereinander.
     sicher = true bevorzugt Module, die gut klappen; sonst steuert der Fluss zwischen Üben und Erfolg. */
  function waehleModul(profil, bereiche, letzteId, sicher) {
    const fokus = aktiveModule(profil, bereiche);
    const alle = aktiveModule(profil, null);
    // 70 % aus dem Gebiet, 30 % gemischt – damit es nie eintönig wird
    let liste = Math.random() < 0.7 ? fokus : alle;
    // Abwechslung: die letzten 3 Module meiden, wenn genug andere da sind, sonst nur das letzte
    const meiden = juengst.module.slice(-3).concat(letzteId ? [letzteId] : []);
    const ohne = liste.filter(m => meiden.indexOf(m.id) < 0);
    if (ohne.length >= 2) liste = ohne;
    else if (liste.length > 1) liste = liste.filter(m => m.id !== letzteId);
    if (!liste.length) liste = alle.length ? alle : module;
    if (!liste.length) return null;
    const F = fluss(profil), lauf = anteil(F.verlauf);
    // druck > 0: Schwächen und Neues häufiger; druck < 0: Erfolgserlebnisse häufiger
    let druck = 1;
    if (sicher) druck = -2;
    else if (F.verlauf.length >= 5) druck = lauf < ANPASSUNG.flussZiel[0] ? -1 : lauf > ANPASSUNG.flussZiel[1] ? 2 : 1;
    const gewichte = liste.map(m => {
      const s = stand(profil, m.id);
      const n = s.richtig + s.falsch;
      const q = quoteVon(s), quote = q === null ? 0.6 : q;
      let w = druck > 0 ? 1 + (1 - quote) * 1.5 * druck : 0.3 + quote * quote * 3 * -druck;
      if (n === 0) w = sicher ? 0.1 : w + (druck > 0 ? 1.5 : 0.3);
      if (!sicher && s.stufe >= maxStufe(m, profil.klasse) && quote > 0.85 && n > 10) w *= 0.5;
      if (s.zuletzt && Date.now() - s.zuletzt > 3 * 864e5) w *= 1.3;     // lange nicht geübt: verteiltes Üben
      juengst.module.slice(-10).forEach(id => { if (id === m.id) w *= 0.7; });   // kürzlich oft dran: seltener
      return Math.max(0.05, w);
    });
    const summe = gewichte.reduce((a, b) => a + b, 0);
    let r = Math.random() * summe;
    for (let i = 0; i < liste.length; i++) { r -= gewichte[i]; if (r <= 0) return liste[i]; }
    return liste[liste.length - 1];
  }

  /* Gedächtnis dieser Sitzung für Abwechslung: zuletzt gewählte Module und gestellte Aufgaben */
  const juengst = { module: [], aufgaben: [] };
  function kennung(m, a) {
    const roh = m.id + '|' + String(a.frage) + '|' + (a.bild || '') + '|' + a.antwort;
    let x = 0;
    for (let i = 0; i < roh.length; i++) x = (x * 31 + roh.charCodeAt(i)) | 0;
    return x;
  }

  function neueAufgabe(profil, bereiche, letzteId) {
    const F = fluss(profil), A = ANPASSUNG;
    const sicher = F.fehler >= A.frustAb;
    for (let v = 0; v < 6; v++) {
      const m = waehleModul(profil, bereiche, letzteId, sicher);
      if (!m) return null;
      const s = stand(profil, m.id), max = maxStufe(m, profil.klasse);
      if (s.zuletzt && Date.now() - s.zuletzt > A.pauseTage * 864e5 && s.stufe > 1 && !s.aufgefrischt) {
        s.stufe--; s.einstufung = true; s.verlauf = []; s.aufgefrischt = true;
      }
      let stufe = Math.min(s.stufe, max), art = null;
      if (sicher) { art = 'sicher'; if (stufe > 1) stufe--; }
      else if (stufe < max && !s.einstufung && F.serie >= A.kniffligAb && Math.random() < A.kniffligChance) { stufe++; art = 'knifflig'; }
      else if (stufe > 1 && !s.einstufung && Math.random() < A.wiederholung) { stufe = h.zufall(1, stufe - 1); art = 'wiederholung'; }
      try {
        // dieselbe Aufgabe nicht kurz hintereinander: bis zu 12 Versuche für eine neue
        let a = null;
        for (let w = 0; w < 12; w++) {
          const neu = m.erzeuge(stufe, { klasse: profil.klasse, h: h, bild: ZZ.bild });
          if (!neu || neu.frage === undefined || neu.antwort === undefined) break;
          a = neu;
          if (juengst.aufgaben.indexOf(kennung(m, neu)) < 0) break;
        }
        if (a) {
          juengst.aufgaben.push(kennung(m, a)); if (juengst.aufgaben.length > 80) juengst.aufgaben.shift();
          juengst.module.push(m.id); if (juengst.module.length > 12) juengst.module.shift();
          a.modul = m;
          a.stufe = stufe;
          a.art = art;
          a.start = Date.now();
          a.typ = a.typ || m.typ;
          if (a.typ === 'auswahl' && !a.optionen) a.typ = 'eingabe';
          if (art === 'knifflig') a.hinweis = '⭐ Knifflige Bonusaufgabe!' + (a.hinweis ? ' ' + a.hinweis : '');
          return a;
        }
      } catch (e) { console.warn('[Zahlenzauber] Fehler in Modul', m.id, e); }
      letzteId = m.id;
    }
    return null;
  }

  function pruefe(aufgabe, eingabe) {
    const norm = v => String(v).trim().replace(',', '.').toLowerCase();
    return norm(eingabe) === norm(aufgabe.antwort);
  }

  /* Ergebnis eintragen, Stufe anpassen. Gibt 'hoch' | 'runter' | null zurück */
  function bewerte(profil, aufgabe, richtig) {
    const m = aufgabe.modul, A = ANPASSUNG;
    const s = stand(profil, m.id), max = maxStufe(m, profil.klasse), F = fluss(profil);
    s.zuletzt = Date.now(); s.aufgefrischt = false;
    F.verlauf.push(richtig ? 1 : 0); while (F.verlauf.length > A.flussFenster) F.verlauf.shift();
    if (richtig) { F.serie++; F.fehler = 0; s.richtig++; } else { F.serie = 0; F.fehler++; s.falsch++; }

    const aufstieg = () => { s.stufe++; s.serie = 0; s.schnell = 0; s.fehlerSerie = 0; s.verlauf = []; if (s.zurueckVon === s.stufe) s.zurueckVon = null; return 'hoch'; };
    // Sichere Aufgaben und Wiederholungen zählen nicht für die Stufe. Eine gelöste Bonusaufgabe beweist die nächste Stufe.
    if (aufgabe.art === 'sicher' || aufgabe.art === 'wiederholung') return null;
    if (aufgabe.art === 'knifflig') return richtig && s.stufe < max ? aufstieg() : null;

    // Tempo: gleitender Mittelwert der Antwortzeit bei richtigen Antworten in diesem Modul
    const dauer = aufgabe.start ? Date.now() - aufgabe.start : 0;
    const schnell = richtig && s.zeit && dauer > 0 && dauer < s.zeit * A.schnellAnteil;
    if (richtig && dauer > 0 && dauer < 120000) s.zeit = s.zeit ? s.zeit * 0.75 + dauer * 0.25 : dauer;

    s.verlauf.push(richtig ? 1 : 0); while (s.verlauf.length > A.fenster) s.verlauf.shift();
    const treffer = s.verlauf.reduce((a, b) => a + b, 0);
    if (richtig) {
      s.serie++; s.fehlerSerie = 0; s.schnell = schnell ? (s.schnell || 0) + 1 : 0;
      const bremse = s.zurueckVon === s.stufe + 1 ? 1 : 0;
      const hoch = (s.einstufung && s.serie >= A.einstufungSerie + bremse) ||
        (s.verlauf.length >= A.fenster && treffer >= A.aufBei + bremse && s.serie >= 2) ||
        (s.serie >= A.aufBei + bremse) ||
        (!bremse && s.schnell >= A.schnellSerie);
      if (hoch && s.stufe < max) return aufstieg();
      return null;
    }
    s.fehlerSerie++; s.serie = 0; s.schnell = 0; s.einstufung = false;
    const runter = s.fehlerSerie >= A.fehlerFolge || (s.verlauf.length >= A.fenster && treffer <= A.abBei);
    if (runter && s.stufe > 1) { s.zurueckVon = s.stufe; s.stufe--; s.fehlerSerie = 0; s.verlauf = []; return 'runter'; }
    return null;
  }

  /* ---------- Andockpunkte für Erweiterungen (Events, Überraschungen …) ----------
     Eine Erweiterung meldet sich mit ZZ.bei('name', fn) an. Das Spiel ruft
     ZZ.ausloesen('name', ctx) auf. Bekannte Andockpunkte:
       kampfStart  ctx = { P, kampf, ui }           Monster austauschen, kampf.schillernd setzen …
       arena       ctx = { P, kampf, arena, ui }    Arena dekorieren (z. B. Wetter)
       richtig     ctx = { P, kampf, ui }           nach jeder richtigen Antwort
       sieg        ctx = { P, kampf, bonus, html, ui }  bonus = Extra-Münzen, html = Zeilen fürs Sieg-Fenster
       karte       ctx = { P, banner, gebiete, ui } Karte dekorieren (gebiete = [{ g, el }])
  */
  const haken = {};
  function bei(name, fn) { (haken[name] = haken[name] || []).push(fn); }
  function ausloesen(name, ctx) {
    (haken[name] || []).forEach(fn => { try { fn(ctx); } catch (e) { console.warn('[Zahlenzauber] Fehler in Erweiterung bei', name, e); } });
    return ctx;
  }

  /* Registrierungen, die Erweiterungen nutzen können */
  const events = [], items = [], extraAbzeichen = [];
  function event(def) {
    if (!def || !def.id || !def.titel || !/^\d\d-\d\d$/.test(def.von || '') || !/^\d\d-\d\d$/.test(def.bis || '')) { fehler.push('Event ' + (def && def.id) + ': id, titel, von, bis (MM-TT) nötig'); return; }
    events.push(Object.assign({ monster: {}, belohnungen: [], monsterChance: 0.35, farbe: '#8e5bea' }, def));
  }
  function item(def) {   // { kategorie: 'hut'|'brille'|'muster', id, name, herkunft, zeichne(robe, zauber) }
    if (!def || !def.id || !def.kategorie) return;
    items.push(def);
    if (def.zeichne && window.ZZ.kunst) window.ZZ.kunst.extra[def.kategorie][def.id] = def.zeichne;
  }
  function abzeichen(def) { if (def && def.id && typeof def.ok === 'function') extraAbzeichen.push(def); }

  return { BEREICHE, TYPEN, modul, module, fehler, h, laden, speichern, KEY, get daten() { return daten; }, get speicherFehler() { return speicherFehler; },
           modulAktiv, aktiveModule, stand, maxStufe, startStufe, ANPASSUNG, neueAufgabe, pruefe, bewerte,
           bei, ausloesen, event, events, item, items, abzeichen, extraAbzeichen };
})();
