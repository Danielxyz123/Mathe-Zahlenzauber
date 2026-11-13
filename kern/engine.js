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

  /* ---------- Lernstand pro Modul ---------- */
  function stand(profil, id) {
    profil.stand = profil.stand || {};
    if (!profil.stand[id]) profil.stand[id] = { stufe: 1, richtig: 0, falsch: 0, serie: 0, fehlerSerie: 0, zuletzt: 0 };
    return profil.stand[id];
  }

  /* Adaptive Auswahl: Schwächen und Neues häufiger, nie zweimal dasselbe Modul hintereinander */
  function waehleModul(profil, bereiche, letzteId) {
    const fokus = aktiveModule(profil, bereiche);
    const alle = aktiveModule(profil, null);
    // 70 % aus dem Gebiet, 30 % gemischt – damit es nie eintönig wird
    let liste = Math.random() < 0.7 ? fokus : alle;
    if (liste.length > 1) liste = liste.filter(m => m.id !== letzteId);
    if (!liste.length) liste = alle.length ? alle : module;
    if (!liste.length) return null;
    const gewichte = liste.map(m => {
      const s = stand(profil, m.id);
      const n = s.richtig + s.falsch;
      const quote = n ? s.richtig / n : 0.5;
      let w = 1 + (1 - quote) * 2.5;
      if (n === 0) w += 2;
      if (s.stufe >= m.stufen && quote > 0.85 && n > 10) w *= 0.5;
      return w;
    });
    const summe = gewichte.reduce((a, b) => a + b, 0);
    let r = Math.random() * summe;
    for (let i = 0; i < liste.length; i++) { r -= gewichte[i]; if (r <= 0) return liste[i]; }
    return liste[liste.length - 1];
  }

  function neueAufgabe(profil, bereiche, letzteId) {
    for (let v = 0; v < 6; v++) {
      const m = waehleModul(profil, bereiche, letzteId);
      if (!m) return null;
      const s = stand(profil, m.id);
      try {
        const a = m.erzeuge(Math.min(s.stufe, m.stufen), { klasse: profil.klasse, h: h, bild: ZZ.bild });
        if (a && a.frage !== undefined && a.antwort !== undefined) {
          a.modul = m;
          a.stufe = s.stufe;
          a.typ = a.typ || m.typ;
          if (a.typ === 'auswahl' && !a.optionen) a.typ = 'eingabe';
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
    const m = aufgabe.modul;
    const s = stand(profil, m.id);
    s.zuletzt = Date.now();
    let wechsel = null;
    if (richtig) {
      s.richtig++; s.serie++; s.fehlerSerie = 0;
      if (s.serie >= 4 && s.stufe < m.stufen) { s.stufe++; s.serie = 0; wechsel = 'hoch'; }
    } else {
      s.falsch++; s.fehlerSerie++; s.serie = 0;
      if (s.fehlerSerie >= 2 && s.stufe > 1) { s.stufe--; s.fehlerSerie = 0; wechsel = 'runter'; }
    }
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
           modulAktiv, aktiveModule, stand, neueAufgabe, pruefe, bewerte,
           bei, ausloesen, event, events, item, items, abzeichen, extraAbzeichen };
})();
