/* =====================================================================
   ZAHLENZAUBER – Start: Navigation, Schnittstelle für Erweiterungen, Spielbeginn
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { GEBIETE } = ZZ.welt;
  const ausruestung = (...a) => G.ausruestung(...a);
  const av = (...a) => G.av(...a);
  const buch = (...a) => G.buch(...a);
  const elternTor = (...a) => G.elternTor(...a);
  const entwicklungHtml = (...a) => G.entwicklungHtml(...a);
  const freigeschaltet = (...a) => G.freigeschaltet(...a);
  const karte = (...a) => G.karte(...a);
  const migriere = (...a) => G.migriere(...a);
  const muenzIcon = (...a) => G.muenzIcon(...a);
  const overlay = (...a) => G.overlay(...a);
  const piep = (...a) => G.piep(...a);
  const profilWahl = (...a) => G.profilWahl(...a);
  const pruefeAbzeichen = (...a) => G.pruefeAbzeichen(...a);
  const schliesseOverlay = (...a) => G.schliesseOverlay(...a);
  const speichern = (...a) => G.speichern(...a);
  const sprechToast = (...a) => G.sprechToast(...a);
  const tierWachsen = (...a) => G.tierWachsen(...a);
  const tiere = (...a) => G.tiere(...a);
  const TON = G.TON;

  /* ---------- Navigation ---------- */
  document.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
    const z = b.dataset.nav;
    if (z === 'karte') karte(); else if (z === 'buch') buch(); else if (z === 'ausruestung') ausruestung(); else if (z === 'tiere') tiere(); else if (z === 'eltern') elternTor();
  }));

  /* ---------- Schnittstelle für Erweiterungen (extras/, events/) ---------- */
  const UI = {
    overlay, schliesse: schliesseOverlay, toast: sprechToast, piep: name => piep(TON[name] || TON.kauf), muenzIcon, speichern,
    karte, av, pruefeAbzeichen, entwicklungHtml, freieGebiete: () => GEBIETE.filter((g, i) => freigeschaltet(i)),
    tierWachsen: n => tierWachsen(n, false)
  };
  ZZ.ui = UI;

  /* ---------- Start ---------- */
  Z.ton = Z.D.ton !== false;
  Z.D.profile.forEach(migriere);
  // Mehrere Kinder auf einem Gerät: beim Öffnen immer zuerst „Wer spielt heute?“.
  // Nur ein Kind: direkt weiter, wo es aufgehört hat.
  Z.P = Z.D.profile.length === 1 ? Z.D.profile[0] : null;
  if (Z.P) { Z.D.aktiv = Z.P.id; karte(); } else profilWahl();

  /* ---------- Als App: offline spielbar, Spielstand dauerhaft ----------
     Nur über eine Web-Adresse (nicht als Datei per Doppelklick). Als App auf dem
     Home-Bildschirm bittet das Spiel den Browser, den Spielstand nie aufzuräumen. */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('[Zahlenzauber] Offline-Modus nicht verfügbar', e)));
  }
  if (G.istApp() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
