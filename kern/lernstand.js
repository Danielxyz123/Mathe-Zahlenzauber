/* =====================================================================
   ZAHLENZAUBER – Lernstand: intelligente Auswertung eines Kindes (Plus)
   Reine Rechnung ohne Oberfläche – genutzt vom Elternportal (Anzeige) und vom Spiel
   (automatisches Schwächen-Training, kern/training.js).
   Braucht: kern/engine.js (ZZ.module, ZZ.maxStufe, ZZ.modulAktiv, ZZ.quartal, ZZ.BEREICHE),
            optional P.lernprotokoll (kern/lernprotokoll.js) für Trends.

   ZZ.lernstand.analysieren(profil, { jetzt }) liefert:
     module[]      je geübtem oder fälligem Modul: Quote, Stufe, Status, Trend, „fällig laut Lehrplan“
     bereiche[]    je Lehrplan-Bereich (KMK) zusammengefasst
     lehrplan      wie viele der jetzt fälligen Themen sitzen / laufen / brauchen Übung / fehlen
     aktivitaet    Übungstage und Aufgaben der letzten 7 Tage
     einschaetzung { stufe: 'voraus'|'imPlan'|'aufholen'|'wenigDaten', titel, text }
     staerken[], schwaechen[], trends[]  (je Modul-Einträge)
     empfehlungen[] { art, text, module[] }
     trainingVorschlag[]  Modul-IDs für „Gezielt üben“ (höchstens GRENZEN.training)
   Alle Schwellen stehen in GRENZEN – hier anpassen, nicht im Code verteilt.

   WICHTIG – warum die Stufe zählt und nicht die Trefferquote:
   Die Engine passt die Schwierigkeit so an, dass ein Kind etwa 3 von 4 Aufgaben schafft. Eine Quote um
   70 % ist also der Normalfall beim Lernen, keine Schwäche. Den Lernstand zeigt die erreichte Stufe im
   Verhältnis zur Stufe, die jetzt (Klasse + Quartal) erreichbar ist (ZZ.maxStufe). Die Quote zählt nur
   auf der aktuellen Stufe (P.stand[id].verlauf). Schwäche = trotz Übung unter der erreichbaren Stufe
   festgefahren, oder schon auf der Einstiegsstufe unter GRENZEN.schwer.
   ===================================================================== */
(function () {
  'use strict';
  const GRENZEN = {
    mindestAufgaben: 6,        // darunter: zu wenig Daten für ein Urteil über ein Modul
    sicher: 0.8,               // Quote auf der erreichbaren Stufe für „sitzt sicher“
    schwer: 0.6,               // Quote auf der Einstiegsstufe, unter der es „schwer fällt“
    festgefahren: 20,          // so viele Aufgaben unter der erreichbaren Stufe, dann „braucht Übung“ statt „im Aufbau“
    trendMindest: 8,           // Aufgaben je Zeitraum, damit ein Trend zählt
    trendSchwelle: 0.12,       // so viel besser/schlechter (auf gleicher Stufe), damit es als Trend gilt
    trendTage: 14,             // „zuletzt“ = die letzten 2 Wochen, verglichen mit der Zeit davor
    vergessenTage: 21,         // so lange nicht geübt → Auffrischen empfehlen
    training: 3                // so viele Module schlägt das Training höchstens vor
  };
  const STATUS = {
    sicher:   { name: 'sitzt sicher',      rang: 0 },     // erreichbare Stufe, dort ≥ 80 %
    gut:      { name: 'läuft gut',         rang: 1 },     // erreichbare Stufe, noch nicht ganz sicher
    aufbau:   { name: 'im Aufbau',         rang: 2 },     // steigt gerade auf, normal beim Lernen
    ueben:    { name: 'braucht Übung',     rang: 3 },     // festgefahren unter der erreichbaren Stufe
    schwer:   { name: 'fällt noch schwer', rang: 4 },     // schon die Einstiegsstufe klappt kaum
    wenig:    { name: 'erst angefangen',   rang: 5 },
    offen:    { name: 'noch nicht geübt',  rang: 6 }
  };

  const tag = 864e5;
  const pct = q => Math.round(100 * q);
  function namen(liste) {
    const n = liste.map(m => m.titel);
    return n.length <= 1 ? n.join('') : n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1];
  }

  /* Trend eines Moduls aus dem Wochenprotokoll: letzte trendTage gegen alles davor.
     Stufe vor Quote: Aufstieg = Fortschritt (auch wenn die Quote danach erst sinkt). */
  function trendVon(profil, id, jetzt) {
    const L = profil.lernprotokoll || {}, grenze = jetzt - GRENZEN.trendTage * tag;
    const neu = [0, 0, 0], alt = [0, 0, 0];
    Object.keys(L).forEach(w => {
      const e = L[w] && L[w][id]; if (!e) return;
      const ziel = new Date(w + 'T12:00:00').getTime() + 3 * tag >= grenze ? neu : alt;   // Wochenmitte entscheidet
      ziel[0] += e[0]; ziel[1] += e[1]; ziel[2] = Math.max(ziel[2], e[2] || 0);
    });
    if (neu[0] < GRENZEN.trendMindest || alt[0] < GRENZEN.trendMindest) return null;
    const vorher = alt[1] / alt[0], nachher = neu[1] / neu[0];
    const stufen = neu[2] - alt[2];
    const delta = stufen > 0 ? 1 : stufen < 0 ? -1 : Math.abs(nachher - vorher) >= GRENZEN.trendSchwelle ? nachher - vorher : 0;
    return { vorher, nachher, stufeVorher: alt[2], stufeNachher: neu[2], art: stufen ? 'stufe' : 'quote', delta };
  }

  function modulAuswerten(profil, m, jetzt) {
    const s = (profil.stand || {})[m.id] || null;
    const n = s ? (s.richtig || 0) + (s.falsch || 0) : 0;
    const max = ZZ.maxStufe ? ZZ.maxStufe(m, profil) : m.stufen || 1;               // jetzt erreichbar
    const start = ZZ.startStufe ? Math.min(ZZ.startStufe(m, profil), max) : 1;      // Einstieg für diese Klasse
    const stufe = s ? Math.min(s.stufe || 1, max) : 0;
    const gesamt = n ? s.richtig / n : null;
    const v = s && Array.isArray(s.verlauf) && s.verlauf.length >= 3 ? s.verlauf.reduce((a, b) => a + b, 0) / s.verlauf.length : null;
    const quote = v !== null ? v : gesamt;                                          // Quote auf der aktuellen Stufe
    const abgeschaltet = (profil.modulWahl || {})[m.id] === false;
    const faellig = !!(ZZ.modulAktiv && m.klassen.indexOf(profil.klasse) >= 0 && ZZ.modulAktiv(Object.assign({}, profil, { modulWahl: {} }), m));
    let status;
    if (!n) status = 'offen';
    else if (n < GRENZEN.mindestAufgaben) status = 'wenig';
    else if (stufe >= max) status = quote >= GRENZEN.sicher ? 'sicher' : 'gut';
    else if (stufe <= start && quote < GRENZEN.schwer) status = 'schwer';
    else if (n >= GRENZEN.festgefahren) status = 'ueben';
    else status = 'aufbau';
    const zuletztTage = s && s.zuletzt ? Math.floor((jetzt - s.zuletzt) / tag) : null;
    return { id: m.id, titel: m.titel, bereich: m.bereich, thema: m.thema || '', n, quote, gesamt, stufe, maxStufe: max, startStufe: start,
      fortschritt: max > 1 ? Math.max(0, stufe - 1) / (max - 1) : (stufe ? 1 : 0), status, statusName: STATUS[status].name,
      faellig, abgeschaltet, zuletztTage, trend: n ? trendVon(profil, m.id, jetzt) : null };
  }

  /* Wie dringend sollte ein Modul geübt werden? (höher = dringender) */
  function bedarf(x) {
    if (x.status !== 'schwer' && x.status !== 'ueben') return 0;
    let b = (x.maxStufe - x.stufe + 1) / x.maxStufe + (x.status === 'schwer' ? 0.5 : 0);
    if (x.faellig) b *= 1.4;                                   // jetzt im Unterricht dran
    if (x.trend && x.trend.delta < 0) b += 0.2;                // wird gerade schlechter
    if (x.trend && x.trend.delta > 0) b *= 0.6;                // erholt sich schon
    return b;
  }

  function analysieren(profil, opt) {
    const jetzt = (opt && opt.jetzt) || Date.now();
    const alle = (ZZ.module || []).filter(m => m.klassen.indexOf(profil.klasse) >= 0 || ((profil.stand || {})[m.id]));
    const module = alle.map(m => modulAuswerten(profil, m, jetzt)).filter(x => x.n > 0 || x.faellig);

    // Lehrplan: jetzt fällige Themen der Klasse
    const faellig = module.filter(x => x.faellig);
    const zaehle = st => faellig.filter(x => st.indexOf(x.status) >= 0).length;
    const lehrplan = { gesamt: faellig.length, sicher: zaehle(['sicher']), gut: zaehle(['gut']), aufbau: zaehle(['aufbau']), ueben: zaehle(['ueben', 'schwer']),
      offen: zaehle(['offen', 'wenig']), quartal: ZZ.quartal ? ZZ.quartal(profil) : null, klasse: profil.klasse };

    // Bereiche
    const B = ZZ.BEREICHE || {};
    const bereiche = Object.keys(B).map(id => {
      const ms = module.filter(x => x.bereich === id && x.n >= GRENZEN.mindestAufgaben);
      const n = ms.reduce((a, x) => a + x.n, 0);
      // Stand = Anteil der erreichbaren Stufen (nicht die Trefferquote, siehe oben)
      const q = ms.length ? ms.reduce((a, x) => a + x.fortschritt, 0) / ms.length : null;
      const schwach = ms.filter(x => x.status === 'ueben' || x.status === 'schwer').length;
      return { id, name: B[id].name, module: ms.length, faellig: module.filter(x => x.bereich === id && x.faellig).length, n, quote: q, schwach,
        status: q === null ? 'offen' : schwach >= Math.max(1, ms.length / 3) ? 'ueben' : q >= 0.8 ? 'sicher' : 'gut' };
    }).filter(b => b.module || b.faellig);

    // Aktivität (statistik.tage, Schlüssel wie im Spiel: toISOString)
    const T = (profil.statistik && profil.statistik.tage) || {};
    let tage7 = 0, aufgaben7 = 0, richtig7 = 0;
    for (let i = 0; i < 7; i++) { const k = new Date(jetzt - i * tag).toISOString().slice(0, 10); const t = T[k]; if (t && t.a) { tage7++; aufgaben7 += t.a; richtig7 += t.r || 0; } }
    const aktivitaet = { tage7, aufgaben7, quote7: aufgaben7 ? richtig7 / aufgaben7 : null, schnitt: tage7 ? Math.round(aufgaben7 / tage7) : 0 };

    const bewertet = module.filter(x => x.n >= GRENZEN.mindestAufgaben);
    const staerken = bewertet.filter(x => x.status === 'sicher' || x.status === 'gut').sort((a, b) => (a.status === 'sicher' ? 0 : 1) - (b.status === 'sicher' ? 0 : 1) || b.quote - a.quote);
    const schwaechen = bewertet.filter(x => bedarf(x) > 0).sort((a, b) => bedarf(b) - bedarf(a));
    const trends = module.filter(x => x.trend && x.trend.delta !== 0).sort((a, b) => b.trend.delta - a.trend.delta);
    // länger nicht geübt (ohne Themen, die gerade besser werden – sonst widerspricht sich die Liste)
    const vergessen = bewertet.filter(x => x.faellig && !x.abgeschaltet && x.zuletztTage !== null && x.zuletztTage >= GRENZEN.vergessenTage && x.status !== 'sicher' && !(x.trend && x.trend.delta > 0));
    // im Unterricht dran, aber kaum geübt – nicht, wenn die Eltern das Modul im Spiel abgeschaltet haben
    const offen = faellig.filter(x => (x.status === 'offen' || x.status === 'wenig') && !x.abgeschaltet);

    // Gesamteinschätzung gegenüber dem Lehrplan
    const name = profil.name || 'Ihr Kind';
    let einschaetzung;
    if (bewertet.length < 3) einschaetzung = { stufe: 'wenigDaten', titel: 'Noch zu wenig Daten', text: 'Nach ein paar Tagen Üben entsteht hier ein genaues Bild.' };
    else {
      const geuebt = lehrplan.gesamt - lehrplan.offen;
      const ok = geuebt ? (lehrplan.sicher + lehrplan.gut + lehrplan.aufbau) / geuebt : 0;
      const sicherAnteil = geuebt ? (lehrplan.sicher + lehrplan.gut) / geuebt : 0;
      if (lehrplan.ueben >= Math.max(2, geuebt * 0.25)) einschaetzung = { stufe: 'aufholen', titel: 'Hier lohnt gezieltes Üben', text: lehrplan.ueben + ' aktuelle Themen kommen trotz Übung nicht voran. Gezieltes Training hilft hier am meisten.' };
      else if (sicherAnteil >= 0.7 && staerken.length >= 4) einschaetzung = { stufe: 'voraus', titel: name + ' ist gut dabei', text: 'Die meisten aktuellen Themen sitzen sicher. Ruhig etwas mehr Herausforderung zutrauen.' };
      else if (ok >= 0.5 || !lehrplan.gesamt) einschaetzung = { stufe: 'imPlan', titel: 'Im Plan', text: 'Der Lernstand passt zu Klasse ' + profil.klasse + (lehrplan.quartal ? ', ' + lehrplan.quartal + '. Quartal' : '') + '.' };
      else einschaetzung = { stufe: 'imPlan', titel: 'Auf dem Weg', text: 'Viele aktuelle Themen sind im Aufbau – das Spiel steigert die Schwierigkeit Schritt für Schritt.' };
    }

    // Empfehlungen (in der Reihenfolge der Wichtigkeit)
    const empfehlungen = [];
    if (aktivitaet.tage7 <= 2 && bewertet.length) empfehlungen.push({ art: 'regelmaessig', text: 'Diese Woche wurde an ' + aktivitaet.tage7 + ' Tag' + (aktivitaet.tage7 === 1 ? '' : 'en') + ' geübt. Am besten wirken kurze Einheiten an 4–5 Tagen pro Woche.', module: [] });
    if (schwaechen.length) empfehlungen.push({ art: 'schwaechen', text: 'Gezielt trainieren: ' + namen(schwaechen.slice(0, GRENZEN.training)) + '.', module: schwaechen.slice(0, GRENZEN.training).map(x => x.id) });
    if (vergessen.length) empfehlungen.push({ art: 'auffrischen', text: 'Länger nicht geübt, bitte auffrischen: ' + namen(vergessen.slice(0, 3)) + '.', module: vergessen.slice(0, 3).map(x => x.id) });
    if (offen.length) empfehlungen.push({ art: 'neu', text: 'Im Unterricht jetzt dran, im Spiel noch kaum geübt: ' + namen(offen.slice(0, 3)) + (offen.length > 3 ? ' und ' + (offen.length - 3) + ' weitere' : '') + '.', module: offen.slice(0, 3).map(x => x.id) });
    if (aktivitaet.quote7 !== null && aktivitaet.aufgaben7 >= 20 && aktivitaet.quote7 < 0.55) empfehlungen.push({ art: 'frust', text: 'Diese Woche klappten nur ' + pct(aktivitaet.quote7) + ' % der Aufgaben. Das Spiel macht es automatisch leichter – loben Sie das Dranbleiben.', module: [] });
    if (einschaetzung.stufe === 'voraus') empfehlungen.push({ art: 'mehr', text: 'Für mehr Herausforderung im Spiel unter Eltern das nächste Quartal oder zusätzliche Module einschalten.', module: [] });
    const besser = trends.filter(x => x.trend.delta > 0 && (x.trend.art === 'stufe' || x.status !== 'schwer'));
    if (besser.length) empfehlungen.push({ art: 'lob', text: 'Deutlich besser geworden: ' + namen(besser.slice(0, 3)) + '. Gerne loben!', module: [] });

    // Trainingsvorschlag: zuerst Schwächen, dann (falls keine) länger nicht Geübtes
    let trainingVorschlag = schwaechen.slice(0, GRENZEN.training).map(x => x.id);
    if (!trainingVorschlag.length) trainingVorschlag = vergessen.slice(0, GRENZEN.training).map(x => x.id);

    return { profilId: profil.id, name, jetzt, module, bereiche, lehrplan, aktivitaet, einschaetzung, staerken, schwaechen, trends, vergessen, offen, empfehlungen, trainingVorschlag };
  }

  window.ZZ = window.ZZ || {};
  ZZ.lernstand = { GRENZEN, STATUS, analysieren, modulAuswerten, bedarf };
})();
