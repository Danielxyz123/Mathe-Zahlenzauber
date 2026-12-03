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
  /* ---------- Quartal im Schuljahr ----------
     profil.quartal = 1–4 (von Eltern festgelegt) oder leer = automatisch nach Datum:
     Aug–Okt 1., Nov–Jan 2., Feb–Apr 3., Mai–Jul 4. Quartal. */
  function quartalNachDatum(d) { const mo = (d || new Date()).getMonth(); return mo >= 7 && mo <= 9 ? 1 : mo >= 10 || mo === 0 ? 2 : mo <= 3 ? 3 : 4; }
  function quartal(profil) { const q = profil && profil.quartal; return q >= 1 && q <= 4 ? q : quartalNachDatum(); }
  /* Ab welchem Quartal ist das Modul in dieser Klasse dran? (daten/lehrplan.js) */
  function abQuartal(m, klasse) { const L = ZZ.lehrplan && ZZ.lehrplan[m.id]; return (L && L[klasse]) || 1; }

  function modulAktiv(profil, m) {
    const ov = (profil.modulWahl || {})[m.id];
    if (ov === true) return true;
    if (ov === false) return false;
    return m.klassen.indexOf(profil.klasse) >= 0 && abQuartal(m, profil.klasse) <= quartal(profil);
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

  /* Höchste Stufe eines Moduls für ein Profil (oder nur eine Klasse).
     stufenFuer: { 1: 2 } = Klasse 1 nur bis Stufe 2.
     Neue Themen der Klasse (erste Klasse des Moduls) wachsen mit dem Schuljahr: Seit wann das Modul
     dran ist, bestimmt, wie viele Stufen schon offen sind (gerade neu: Grundstufe, später mehr). */
  function maxStufe(m, wer) {
    const profil = wer && typeof wer === 'object' ? wer : null, klasse = profil ? profil.klasse : wer;
    const f = m.stufenFuer && m.stufenFuer[klasse];
    let max = Math.max(1, Math.min(m.stufen, f || m.stufen));
    if (profil && klasse === Math.min.apply(null, m.klassen) && max > 1) {
      const dabei = Math.max(1, quartal(profil) - abQuartal(m, klasse) + 1);   // 1 = gerade neu eingeführt
      max = Math.max(1, Math.min(max, Math.round(max * (dabei + 0.5) / 4)));
    }
    return max;
  }
  /* Startstufe: je Klasse über der ersten Klasse des Moduls eine Stufe höher.
     Module, die ihren Zahlenraum selbst an die Klasse anpassen (skaliert: true), höchstens eine Stufe höher. */
  function startStufe(m, wer) {
    const klasse = wer && typeof wer === 'object' ? wer.klasse : wer;
    const min = Math.min.apply(null, m.klassen);
    if (!klasse || klasse <= min || m.klassen.indexOf(klasse) < 0) return 1;
    return Math.min(maxStufe(m, wer), 1 + Math.min(klasse - min, m.skaliert ? 1 : 9));
  }

  function stand(profil, id) {
    profil.stand = profil.stand || {};
    let s = profil.stand[id];
    const m = module.find(x => x.id === id);
    if (!s) s = profil.stand[id] = { stufe: m ? startStufe(m, profil) : 1, richtig: 0, falsch: 0, serie: 0, fehlerSerie: 0, zuletzt: 0, einstufung: true, verlauf: [] };
    if (!Array.isArray(s.verlauf)) {      // älterer Spielstand: ergänzen und, falls kaum geübt, richtig einstufen
      s.verlauf = [];
      const n = s.richtig + s.falsch;
      s.einstufung = n < 3;
      if (m && n < 3) s.stufe = Math.max(s.stufe, startStufe(m, profil));
    }
    if (m && s.stufe > maxStufe(m, profil)) s.stufe = maxStufe(m, profil);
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
  /* Vorrang (Andockpunkt 'modulVorrang'): Erweiterungen wie das Plus-Training (kern/training.js)
     können Module vorgeben. Sie füllen ctx.ids (Modul-IDs), ctx.anteil (0–1 = Anteil der Aufgaben)
     und optional ctx.hinweis (Text über der Aufgabe, z. B. „🎯 Training“).
     Nie bei „sicheren“ Trostaufgaben, nie zweimal dasselbe Modul hintereinander, wenn es Alternativen gibt. */
  function vorrangModul(profil, bereiche, letzteId) {
    const v = ausloesen('modulVorrang', { profil, bereiche, ids: null, anteil: 0 });
    if (!v || !v.ids || !v.ids.length || !(Math.random() < v.anteil)) return null;
    let liste = module.filter(m => v.ids.indexOf(m.id) >= 0);
    if (liste.length > 1) liste = liste.filter(m => m.id !== letzteId);
    if (!liste.length) return null;
    vorrangHinweis = v.hinweis || '';
    return liste[Math.floor(Math.random() * liste.length)];
  }
  let vorrangHinweis = '';

  function waehleModul(profil, bereiche, letzteId, sicher) {
    if (!sicher) { const t = vorrangModul(profil, bereiche, letzteId); if (t) { t.__vorrang = true; return t; } }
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
      if (!sicher && s.stufe >= maxStufe(m, profil) && quote > 0.85 && n > 10) w *= 0.5;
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
      const vorrang = !!m.__vorrang; delete m.__vorrang;
      const s = stand(profil, m.id), max = maxStufe(m, profil);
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
          const neu = m.erzeuge(stufe, { klasse: profil.klasse, quartal: quartal(profil), h: h, bild: ZZ.bild });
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
          a.vorrang = vorrang;              // aus dem Training (Andockpunkt 'modulVorrang')
          a.start = Date.now();
          a.typ = a.typ || m.typ;
          if (a.typ === 'auswahl' && !a.optionen) a.typ = 'eingabe';
          if (vorrang && vorrangHinweis) a.hinweis = vorrangHinweis + (a.hinweis ? ' ' + a.hinweis : '');
          if (art === 'knifflig') a.hinweis = '⭐ Knifflige Bonusaufgabe!' + (a.hinweis ? ' ' + a.hinweis : '');
          return a;
        }
      } catch (e) { console.warn('[Zahlenzauber] Fehler in Modul', m.id, e); }
      letzteId = m.id;
    }
    return null;
  }

  /* Antwort prüfen: Text genau, Zahlen nach Wert (2 = 2,0 = 2,00; Komma oder Punkt) */
  function pruefe(aufgabe, eingabe) {
    const norm = v => String(v).trim().replace(/\s|€/g, '').replace(',', '.').toLowerCase();
    const a = norm(aufgabe.antwort), e = norm(eingabe);
    if (a === e) return true;
    const zahl = /^\d+(\.\d*)?$/;
    return zahl.test(a) && zahl.test(e) && Math.abs(Number(a) - Number(e)) < 1e-9;
  }

  /* Ergebnis eintragen, Stufe anpassen. Gibt 'hoch' | 'runter' | null zurück */
  function bewerte(profil, aufgabe, richtig) {
    const m = aufgabe.modul, A = ANPASSUNG;
    const s = stand(profil, m.id), max = maxStufe(m, profil), F = fluss(profil);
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

  /* „Zu schwer“: Aufgabe überspringen. Kein Fehler in der Statistik, aber das Modul geht eine Stufe
     runter und die nächste Aufgabe ist eine sichere (Frustschutz). Die Aufgabe wird als Rückmeldung
     im Profil gemerkt (profil.feedback, höchstens 200 Einträge) – sichtbar im Elternbereich. */
  function zuSchwer(profil, aufgabe) {
    const m = aufgabe.modul, s = stand(profil, m.id), F = fluss(profil);
    s.zuSchwer = (s.zuSchwer || 0) + 1;
    s.serie = 0; s.schnell = 0; s.fehlerSerie = 0; s.einstufung = false; s.verlauf = [];
    let wechsel = null;
    if (s.stufe > 1 && aufgabe.art !== 'sicher' && aufgabe.art !== 'wiederholung') { s.zurueckVon = s.stufe; s.stufe--; wechsel = 'runter'; }
    F.serie = 0; F.fehler = ANPASSUNG.frustAb;
    const text = v => String(v === undefined ? '' : v).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
    profil.feedback = Array.isArray(profil.feedback) ? profil.feedback : [];
    profil.feedback.push({ zeit: new Date().toISOString(), modul: m.id, titel: m.titel, stufe: aufgabe.stufe, klasse: profil.klasse, quartal: quartal(profil),
      frage: text((aufgabe.hinweis ? aufgabe.hinweis + ' ' : '') + aufgabe.frage), antwort: text(aufgabe.antwort), bild: !!aufgabe.bild });
    while (profil.feedback.length > 200) profil.feedback.shift();
    return wechsel;
  }

  /* ---------- Andockpunkte für Erweiterungen (Events, Überraschungen …) ----------
     Eine Erweiterung meldet sich mit ZZ.bei('name', fn) an. Das Spiel ruft
     ZZ.ausloesen('name', ctx) auf. Bekannte Andockpunkte:
       kampfStart  ctx = { P, kampf, ui }           Monster austauschen, kampf.schillernd setzen …
       arena       ctx = { P, kampf, arena, ui }    Arena dekorieren (z. B. Wetter)
       richtig     ctx = { P, kampf, ui }           nach jeder richtigen Antwort
       sieg        ctx = { P, kampf, bonus, html, ui }  bonus = Extra-Münzen, html = Zeilen fürs Sieg-Fenster
       karte       ctx = { P, banner, gebiete, ui } Karte dekorieren (gebiete = [{ g, el }])
       tiere       ctx = { P, ui }                  Tier-Bildschirm wurde gezeichnet (eigene Abschnitte füllen)
       kampfVorher ctx = { P, g, boss, extra, abbrechen }  vor dem Kampf; abbrechen = true verhindert ihn
       antwort     ctx = { P, aufgabe, richtig, wechsel }  nach jeder Antwort (Lernprotokoll, Training)
       modulVorrang ctx = { profil, bereiche, ids, anteil }  ids/anteil setzen = diese Module bevorzugen (Training)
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
           modulAktiv, aktiveModule, stand, maxStufe, startStufe, quartal, quartalNachDatum, abQuartal, ANPASSUNG, neueAufgabe, pruefe, bewerte, zuSchwer,
           bei, ausloesen, event, events, item, items, abzeichen, extraAbzeichen };
})();
