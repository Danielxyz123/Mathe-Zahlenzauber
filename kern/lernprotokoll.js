/* =====================================================================
   ZAHLENZAUBER – Lernprotokoll: Wochenverlauf pro Modul
   Grundlage für Trends in der Auswertung (kern/lernstand.js). Läuft für alle Kinder mit,
   damit beim Start von Plus schon ein Verlauf da ist. Klein gehalten:
     P.lernprotokoll = { '<Montag YYYY-MM-DD>': { '<modulId>': [aufgaben, richtig, hoechsteStufe] } }
   Es zählen nur echte Aufgaben (keine „sicheren“ Trostaufgaben und Wiederholungen).
   Ereignis 'antwort' kommt aus bildschirme/kampf.js.
   ===================================================================== */
(function () {
  'use strict';
  const WOCHEN = 10;          // so viele Wochen bleiben gespeichert

  function wocheVon(ms) {
    const d = new Date(ms || Date.now()); d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));            // Montag dieser Woche
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function eintragen(P, modulId, richtig, stufe) {
    if (!P || !modulId) return;
    const L = P.lernprotokoll = P.lernprotokoll && typeof P.lernprotokoll === 'object' ? P.lernprotokoll : {};
    const w = wocheVon(), W = L[w] = L[w] || {};
    const e = W[modulId] = W[modulId] || [0, 0, 0];
    e[0]++; if (richtig) e[1]++; if (stufe > e[2]) e[2] = stufe;
    const alle = Object.keys(L).sort(); while (alle.length > WOCHEN) delete L[alle.shift()];
  }

  window.ZZ = window.ZZ || {};
  ZZ.lernprotokoll = { wocheVon, eintragen, WOCHEN };

  if (ZZ.bei) ZZ.bei('antwort', e => {
    const a = e && e.aufgabe;
    if (!a || !a.modul || a.art === 'sicher' || a.art === 'wiederholung') return;
    const s = e.P && e.P.stand && e.P.stand[a.modul.id];
    eintragen(e.P, a.modul.id, e.richtig, s ? s.stufe : 0);
  });
})();
