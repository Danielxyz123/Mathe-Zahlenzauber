/* Tests: Intelligente Auswertung (kern/lernstand.js) und Lernprotokoll */
(function () {
  'use strict';
  const { gruppe, test, gleich, wahr, falsch, enthaelt } = TEST;
  const tag = 864e5;
  // Modul mit mindestens 3 erreichbaren Stufen und Einstieg auf Stufe 1 (Klasse 2, Q4)
  function modulMitStufen() {
    const P = testProfil(2, 4);
    return ZZ.module.filter(m => m.klassen.indexOf(2) >= 0 && ZZ.modulAktiv(P, m) && ZZ.maxStufe(m, P) >= 3 && ZZ.startStufe(m, P) === 1)[0];
  }
  function mitStand(m, stufe, richtig, falsch_, verlauf, extra) {
    const P = testProfil(2, 4, extra);
    P.stand[m.id] = { stufe, richtig, falsch: falsch_, verlauf, zuletzt: Date.now() };
    return P;
  }
  const auswerten = P => ZZ.lernstand.analysieren(P);
  const zeile = (A, id) => A.module.filter(x => x.id === id)[0];

  gruppe('Lernstand', () => {
    test('Testmodul gefunden', () => wahr(!!modulMitStufen()));
    test('höchste Stufe und 5/5 richtig → sitzt sicher', () => {
      const m = modulMitStufen(), max = ZZ.maxStufe(m, testProfil(2, 4));
      gleich(zeile(auswerten(mitStand(m, max, 30, 3, [1, 1, 1, 1, 1])), m.id).status, 'sicher');
    });
    test('höchste Stufe, ~70 % → läuft gut, keine Schwäche (Engine hält ~75 %)', () => {
      const m = modulMitStufen(), max = ZZ.maxStufe(m, testProfil(2, 4));
      const A = auswerten(mitStand(m, max, 21, 9, [1, 0, 1, 1, 0]));
      gleich(zeile(A, m.id).status, 'gut');
      falsch(A.schwaechen.some(x => x.id === m.id), 'als Schwäche gemeldet');
    });
    test('unter der erreichbaren Stufe festgefahren (≥ 20 Aufgaben) → braucht Übung', () => {
      const m = modulMitStufen();
      const A = auswerten(mitStand(m, 2, 14, 10, [1, 0, 1, 0, 1]));
      gleich(zeile(A, m.id).status, 'ueben');
      enthaelt(A.schwaechen.map(x => x.id), m.id);
      enthaelt(A.trainingVorschlag, m.id);
    });
    test('Einstiegsstufe unter 60 % → fällt schwer', () => {
      const m = modulMitStufen();
      gleich(zeile(auswerten(mitStand(m, 1, 4, 6, [0, 1, 0, 0, 1])), m.id).status, 'schwer');
    });
    test('wenige Aufgaben → erst angefangen, kein Urteil', () => {
      const m = modulMitStufen();
      gleich(zeile(auswerten(mitStand(m, 1, 1, 2, [])), m.id).status, 'wenig');
    });
    test('Aufstieg im Wochenprotokoll → Trend nach oben (Art: Stufe)', () => {
      const m = modulMitStufen(), L = {};
      L[ZZ.lernprotokoll.wocheVon(Date.now() - 28 * tag)] = { [m.id]: [12, 9, 1] };
      L[ZZ.lernprotokoll.wocheVon(Date.now())] = { [m.id]: [12, 7, 3] };
      const t = zeile(auswerten(mitStand(m, 3, 16, 8, [1, 1, 0, 1, 1], { lernprotokoll: L })), m.id).trend;
      wahr(t && t.delta > 0, 'kein Trend: ' + JSON.stringify(t));
      gleich(t.art, 'stufe');
    });
    test('zu wenig Daten → Einschätzung „wenigDaten“', () => {
      gleich(auswerten(testProfil(2, 4)).einschaetzung.stufe, 'wenigDaten');
    });
    test('Lehrplan zählt nur fällige Themen', () => {
      const A = auswerten(testProfil(1, 1));
      gleich(A.lehrplan.gesamt, A.module.filter(x => x.faellig).length);
      wahr(A.lehrplan.gesamt > 0);
    });
    test('Lernprotokoll: zählt Aufgaben, richtige und höchste Stufe je Woche', () => {
      const P = testProfil(2, 4);
      ZZ.lernprotokoll.eintragen(P, 'x', true, 2); ZZ.lernprotokoll.eintragen(P, 'x', false, 3);
      gleich(P.lernprotokoll[ZZ.lernprotokoll.wocheVon()].x, [2, 1, 3]);
    });
    test('Lernprotokoll: höchstens 10 Wochen', () => {
      const P = testProfil(2, 4); P.lernprotokoll = {};
      for (let i = 1; i <= 14; i++) P.lernprotokoll[ZZ.lernprotokoll.wocheVon(Date.now() - i * 7 * tag)] = { x: [1, 1, 1] };
      ZZ.lernprotokoll.eintragen(P, 'x', true, 1);
      gleich(Object.keys(P.lernprotokoll).length, ZZ.lernprotokoll.WOCHEN);
      wahr(!!P.lernprotokoll[ZZ.lernprotokoll.wocheVon()], 'aktuelle Woche fehlt');
    });
  });

  gruppe('Training', () => {
    const T = () => ZZ.training;
    test('alte Einstellung { modus, module } wird übernommen', () => {
      const m = modulMitStufen();
      const t = T().einstellung({ training: { modus: 'eigene', module: [m.id, 'gibtsnicht'], anteil: 50 } });
      gleich(t.auftraege.map(a => a.modul), [m.id]); falsch(t.auto); falsch('modus' in t);
    });
    test('Standard: Automatik an, keine Pflicht, nichts beimischen', () => {
      const t = T().einstellung(null);
      gleich([t.auto, t.pflicht, t.beimischen, t.auftraege], [true, false, 0, []]);
    });
    test('ungültiger Beimisch-Anteil wird 0', () => gleich(T().einstellung({ training: { beimischen: 55 } }).beimischen, 0));
    test('Ziel erreicht: Stufe über dem Ziel', () => {
      const m = modulMitStufen();
      wahr(T().fortschritt(mitStand(m, 3, 10, 2, []), { id: 'a', modul: m.id, ziel: 2 }).erreicht);
    });
    test('Ziel erreicht: auf der Zielstufe 4 von 5 richtig', () => {
      const m = modulMitStufen();
      wahr(T().fortschritt(mitStand(m, 2, 10, 2, [1, 1, 0, 1, 1]), { id: 'a', modul: m.id, ziel: 2 }).erreicht);
      falsch(T().fortschritt(mitStand(m, 2, 10, 2, [1, 0, 0, 1, 1]), { id: 'a', modul: m.id, ziel: 2 }).erreicht, '3 von 5');
    });
    test('Ziel nicht erreicht: Balken unter 100 %', () => {
      const m = modulMitStufen(), f = T().fortschritt(mitStand(m, 1, 3, 3, [1, 0, 1]), { id: 'a', modul: m.id, ziel: 3 });
      falsch(f.erreicht); wahr(f.anteil < 1);
    });
    test('Themen: offene Aufträge vor der Automatik', () => {
      const m = modulMitStufen(), P = mitStand(m, 2, 14, 10, [1, 0, 1, 0, 1]);
      const anderes = ZZ.aktiveModule(P).filter(x => x.id !== m.id)[0];
      gleich(T().themen(P, { training: { auftraege: [{ id: 'a1', modul: anderes.id, ziel: 5 }] } }).map(x => x.modul), [anderes.id]);
    });
    test('Themen: ohne Auftrag übt die Automatik die Schwächen', () => {
      const m = modulMitStufen(), P = mitStand(m, 2, 14, 10, [1, 0, 1, 0, 1]);
      enthaelt(T().themen(P, null).map(x => x.modul), m.id);
      gleich(T().themen(P, { training: { auto: false } }), []);
    });
  });

  gruppe('Lernzeiten', () => {
    const S = () => ZZ.spielzeiten;
    const um = (std, min, tagOffset) => { const d = new Date(2026, 11, 7 + (tagOffset || 0), std, min); return d.getTime(); };   // Mo 07.12.2026
    test('Standardwerte: 20 Min, Ankündigung 5 Min, Menü 2 Min', () => {
      const v = S().vollstaendig({});
      gleich([v.limit, v.warnung, v.menue], [20, 5, 2]);
      gleich(S().vollstaendig({ limit: 'x' }).limit, 20);
    });
    test('Tageslimit erreicht → Sperre „limit“', () => {
      const r = S().vollstaendig({});
      gleich(S().pruefen(r, um(10, 0), 19), null);
      gleich(S().pruefen(r, um(10, 0), 20).grund, 'limit');
    });
    test('Zeitfenster: davor/danach gesperrt, drin frei', () => {
      const r = S().vollstaendig({ limit: 0, zeiten: { 1: { von: '15:00', bis: '17:00' } } });
      gleich(S().pruefen(r, um(14, 59), 0).grund, 'zeit');
      gleich(S().pruefen(r, um(15, 0), 0), null);
      gleich(S().pruefen(r, um(17, 0), 0).grund, 'zeit');
    });
    test('Tag „aus“ → spielfrei mit Hinweis auf den nächsten Tag', () => {
      const r = S().vollstaendig({ zeiten: { 1: 'aus' } }), s = S().pruefen(r, um(10, 0), 0);
      gleich(s.grund, 'tag'); wahr(/morgen/.test(s.text), s.text);
    });
    test('Pause durch Eltern sperrt, spontane Freigabe hebt alles auf', () => {
      const r = S().vollstaendig({ gesperrt: true });
      gleich(S().pruefen(r, um(10, 0), 0).grund, 'gesperrt');
      r.freiBis = um(11, 0); r.zeiten = { 1: 'aus' };
      gleich(S().pruefen(r, um(10, 0), 99), null);
      gleich(S().rest(r, um(10, 0), 99), 60);
    });
    test('Restzeit: Minimum aus Limit und Fensterende', () => {
      const r = S().vollstaendig({ limit: 20, zeiten: { 1: { von: '15:00', bis: '16:00' } } });
      gleich(S().rest(r, um(15, 50), 5), 10);
      gleich(S().rest(r, um(15, 10), 5), 15);
    });
    test('kein Limit, keine Zeiten → kein Ende', () => gleich(S().rest(S().vollstaendig({ limit: 0 }), um(10, 0), 0), null));
  });
})();
