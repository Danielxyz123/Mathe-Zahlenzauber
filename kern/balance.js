/* =====================================================================
   ZAHLENZAUBER – Spielbalance
   Alle Zahlen, die das Tempo des Spiels bestimmen, an einer Stelle.
   Werte hier ändern, der Spielcode bleibt unberührt.
   ===================================================================== */
ZZ.balance = {
  kampf: {
    herzen: 5,                     // Leben des Kindes pro Kampf
    hpNormal: [6, 7, 8, 9],        // Lebenspunkte normaler Monster je Gebiet (Wiese, Wald, Markt, Wolken)
    hpBoss: [12, 14, 16, 18],      // Lebenspunkte der Bosse je Gebiet
    hpEvent: 7,                    // Lebenspunkte von Event-Monstern
    superzauberSerie: 5,           // alle X richtigen Antworten in Folge: doppelter Schaden
    heilenNormal: 0,               // so viel heilt sich ein normales Monster bei falscher Antwort
    heilenBoss: 1,                 // so viel heilt sich ein Boss bei falscher Antwort
    bossWutAb: 0.5                 // ab diesem Rest-Anteil wird der Boss wütend (heilt dann doppelt)
  },
  belohnung: {
    muenzenSieg: 8,
    muenzenBoss: 25,
    bonusOhneFehler: 5,
    muenzenNiederlage: 2,
    xpProRichtig: 10,
    xpBoss: 30
  },
  karte: { siegeFuerBoss: 4 },
  tagesauftrag: { ziel: 15, muenzen: 25 },
  tiere: {
    stufenXp: [0, 15, 50, 110, 200, 330, 500],   // Wachstum bis Baby, Jung, Teen, Erwachsen, Super, Magisch
    xpProRichtig: 1, xpSieg: 3, xpBoss: 8,
    eiPreis: 60, futterPreis: 5, futterXp: 5, futterProTag: 3
  },
  ueberraschung: { schillernd: 0.08, truhe: 0.25, fund: 0.15 }
};
