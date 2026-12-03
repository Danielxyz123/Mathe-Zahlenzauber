/* =====================================================================
   ZAHLENZAUBER – Spielbalance
   Alle Zahlen, die das Tempo des Spiels bestimmen, an einer Stelle.
   Werte hier ändern, der Spielcode bleibt unberührt.
   ===================================================================== */
ZZ.balance = {
  kampf: {
    herzen: 5,                     // Leben des Kindes pro Kampf
    // Lebenspunkte je Gebiet (Wiese, Wald, Markt, Wolken, Höhle, Riff, Feuerberg, Sternenturm) – neues Gebiet = neuer Wert
    hpNormal: [6, 7, 8, 9, 9, 10, 10, 11],
    hpBoss: [12, 14, 16, 18, 18, 19, 20, 22],
    hpEvent: 7,                    // Lebenspunkte von Event-Monstern
    zuSchwerProKampf: 3,           // so oft darf ein Kind pro Kampf „Zu schwer“ tippen und überspringen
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
    xpProRichtig: 5,               // 2026-12: halbiert (vorher 10/30) – Ränge kamen zu schnell; Stufenformel bleibt, damit niemand zurückfällt
    xpBoss: 15
  },
  karte: { siegeFuerBoss: 6 },     // 2026-12: vorher 4
  tagesauftrag: { ziel: 15, muenzen: 25 },
  tiere: {
    stufenXp: [0, 15, 50, 110, 200, 330, 500],   // Wachstum bis Baby, Jung, Teen, Erwachsen, Super, Magisch
    xpProRichtig: 1, xpSieg: 3, xpBoss: 8,
    eiPreis: 60, futterPreis: 5, futterXp: 5, futterProTag: 3
  },
  ueberraschung: { schillernd: 0.08, truhe: 0.25, fund: 0.15 },
  wesen: {
    xpProRichtig: 1, xpSieg: 3, xpBoss: 8,      // Kraft für das aktive Zauberwesen
    entwicklung: [{ xp: 50, bosse: 1 }, { xp: 150, bosse: 2 }],  // Form 1 → 2 und Form 2 → 3: Kraft und besiegte Bosse
    begegnung: 0.2,                            // Chance auf ein wildes Wesen nach einem Sieg …
    begegnungMaxFehler: 0,                     // … aber nur, wenn der Kampf höchstens so viele Fehler hatte (0 = fehlerfrei)
    seltenFaktor: 0.25                         // seltene Wesen tauchen so viel seltener auf
  }
};
