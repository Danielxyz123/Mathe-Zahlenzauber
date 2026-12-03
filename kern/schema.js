/* =====================================================================
   ZAHLENZAUBER – Spielstand-Schema: Aufbau, Version und Umbau alter Stände
   Jedes Kinderprofil trägt eine Versionsnummer (p.version). Beim Laden, beim Import einer
   Sicherung und beim Konto-Abgleich bringt ZZ.schema.aktualisieren(p) alte Stände Schritt
   für Schritt auf den aktuellen Aufbau.

   Ändert sich der Aufbau eines Profils:
     1. VERSION um eins erhöhen,
     2. in SCHRITTE einen Schritt { zu: neueVersion, text, fn(p) } anhängen (nie alte Schritte ändern),
     3. FELDER anpassen (neue Felder mit Standardwert),
     4. in tests/schema.test.js einen alten Stand als Beispiel ergänzen.
   Erweiterungen (extras/, events/) melden eigene Felder mit ZZ.schema.feld(name, def) an.

   Grundsätze: Unbekannte Felder bleiben erhalten (neuere App-Version, Erweiterungen).
   Ein Stand aus einer NEUEREN Version wird nicht zurückgebaut, nur fehlende Felder ergänzt.
   ===================================================================== */
(function () {
  'use strict';
  const VERSION = 2;

  const istObjekt = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const TYP = {
    text: v => typeof v === 'string',
    zahl: v => typeof v === 'number' && isFinite(v) && v >= 0,
    objekt: istObjekt,
    liste: Array.isArray,
    textOderLeer: v => v === null || typeof v === 'string'
  };

  /* Felder eines Kinderprofils. standard() = Wert, wenn das Feld fehlt oder kaputt ist.
     ergaenzen: Objekt mit Standardschlüsseln auffüllen (vorhandene Werte bleiben). */
  const FELDER = {
    id:         { typ: 'text', pflicht: true, text: 'Kennung, nie ändern (Konto-Abgleich, Lernstand)' },
    name:       { typ: 'text', pflicht: true, text: 'Vorname, höchstens 16 Zeichen' },
    klasse:     { typ: 'zahl', standard: () => 1, text: 'Klasse 1–4' },
    avatar:     { typ: 'objekt', standard: () => ({}), text: 'Aussehen (grafik/kunst.js)' },
    muenzen:    { typ: 'zahl', standard: () => 0 },
    xp:         { typ: 'zahl', standard: () => 0, text: 'Erfahrung, Stufe/Rang daraus berechnet' },
    besitz:     { typ: 'objekt', ergaenzen: true, standard: () => ({ hut: ['zauberhut', 'muetze', 'keiner'], robe: ['#4d8bff', '#ff5d73'], zauber: ['#ffd23f'], brille: ['keine'], muster: ['keins'] }), text: 'gekaufte Sachen je Kategorie' },
    tiere:      { typ: 'liste', standard: () => [], text: 'Monster-Album: Kennungen besiegter Monster' },
    begleiter:  { typ: 'textOderLeer', standard: () => null, text: 'Art des Haustiers im Kampf' },
    haustiere:  { typ: 'objekt', standard: () => ({}), text: '{ art: { xp } }' },
    gebiete:    { typ: 'objekt', standard: () => ({}), text: '{ weltId: { siege, boss, meister } }' },
    quest:      { typ: 'objekt', standard: () => ({ datum: '', geloest: 0, abgeholt: false }), text: 'Tagesauftrag' },
    stand:      { typ: 'objekt', standard: () => ({}), text: 'Lernstand je Modul (kern/engine.js)' },
    modulWahl:  { typ: 'objekt', standard: () => ({}), text: 'Eltern: Module an/aus' },
    statistik:  { typ: 'objekt', ergaenzen: true, standard: () => ({ aufgaben: 0, richtig: 0, besteSerie: 0, siege: 0, bosse: 0, perfekt: 0, tage: {} }) },
    abzeichen:  { typ: 'liste', standard: () => [] },
    futter:     { typ: 'objekt', standard: () => ({ datum: '', n: 0 }) }
  };

  /* Umbauten, in Reihenfolge. Version 1 = alles vor Einführung des Schemas (Dezember 2026). */
  const SCHRITTE = [
    { zu: 2, text: 'Schema eingeführt: Brillen/Muster, Statistik, Haustiere, Futter ergänzt; Begleiter ohne Tier entfernt',
      fn: p => {
        if (p.begleiter && !(istObjekt(p.haustiere) && p.haustiere[p.begleiter])) p.begleiter = null;
      } }
  ];

  function feld(name, def) {
    if (FELDER[name]) throw new Error('Spielstand-Feld „' + name + '“ gibt es schon');
    FELDER[name] = def;
  }

  function standardWert(def) { return def.standard ? def.standard() : undefined; }

  /* Fehlende oder kaputte Felder auf den Standard setzen. Gibt die Liste der Reparaturen zurück. */
  function ergaenzen(p) {
    const rep = [];
    Object.keys(FELDER).forEach(k => {
      const def = FELDER[k];
      if (def.pflicht) return;
      const ok = TYP[def.typ](p[k]);
      if (!ok) { if (p[k] !== undefined) rep.push(k); p[k] = standardWert(def); return; }
      if (def.ergaenzen) {
        const std = standardWert(def);
        Object.keys(std).forEach(x => { if (p[k][x] === undefined || (Array.isArray(std[x]) && !Array.isArray(p[k][x]))) p[k][x] = std[x]; });
      }
    });
    return rep;
  }

  /* Profil auf den aktuellen Stand bringen (verändert p und gibt es zurück) */
  function aktualisieren(p) {
    if (!istObjekt(p)) return p;
    const v = Number(p.version) >= 1 ? Number(p.version) : 1;
    if (v < VERSION) SCHRITTE.forEach(s => { if (s.zu > v && s.zu <= VERSION) s.fn(p); });
    ergaenzen(p);
    if (p.begleiter && !p.haustiere[p.begleiter]) p.begleiter = null;
    p.version = Math.max(v, VERSION);                    // neuere Stände behalten ihre Nummer
    return p;
  }

  /* Probleme auflisten, ohne etwas zu ändern (für Tests und Fehlersuche). [] = in Ordnung */
  function pruefen(p) {
    if (!istObjekt(p)) return ['kein Objekt'];
    const f = [];
    Object.keys(FELDER).forEach(k => { if (!TYP[FELDER[k].typ](p[k])) f.push(k + ' ist kein ' + FELDER[k].typ); });
    if (typeof p.name === 'string' && !p.name.trim()) f.push('name ist leer');
    if (!(p.version >= 1)) f.push('version fehlt');
    return f;
  }

  window.ZZ = window.ZZ || {};
  ZZ.schema = { VERSION, FELDER, SCHRITTE, TYP, feld, aktualisieren, ergaenzen, pruefen };
})();
