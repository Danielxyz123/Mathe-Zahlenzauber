/* =====================================================================
   ZAHLENZAUBER – Spielstand: Profile, Stufen, Ränge, Abzeichen-Prüfung
   ===================================================================== */
(function () {
  'use strict';
  /* Gemeinsamer Zustand aller Bildschirme */
  const Z = { D: ZZ.laden(), P: null, kampf: null, ton: true };
  const G = ZZ.spiel = {
    zustand: Z,
    get profil() { return Z.P; },                          // für Tests und Erweiterungen
    get aufgabe() { return Z.kampf && Z.kampf.aufgabe; }
  };
  const B = ZZ.balance;
  const { GEBIETE, STANDARD, RAENGE, ABZEICHEN } = ZZ.welt;

  const heute = () => new Date().toISOString().slice(0, 10);
  function neuesProfil(name, klasse, avatar) {
    return migriere({
      id: 'p' + Date.now().toString(36), name, klasse, avatar,
      muenzen: 10, xp: 0, besitz: { hut: ['zauberhut', 'muetze', 'keiner'], robe: ['#4d8bff', '#ff5d73'], zauber: ['#ffd23f'] },
      tiere: [], begleiter: null, gebiete: {}, quest: { datum: heute(), geloest: 0, abgeholt: false }, stand: {}, modulWahl: {}
    });
  }
  /* Ältere Spielstände auf den aktuellen Aufbau bringen */
  function migriere(p) {
    p.besitz.brille = p.besitz.brille || ['keine'];
    p.besitz.muster = p.besitz.muster || ['keins'];
    p.statistik = Object.assign({ aufgaben: 0, richtig: 0, besteSerie: 0, siege: 0, bosse: 0, perfekt: 0, tage: {} }, p.statistik || {});
    p.abzeichen = p.abzeichen || [];
    p.haustiere = p.haustiere || {};
    if (p.begleiter && !p.haustiere[p.begleiter]) p.begleiter = null;
    p.futter = p.futter || { datum: '', n: 0 };
    return p;
  }
  function rang(p) { const l = level(p.xp).l; let r = 0; RAENGE.forEach((x, i) => { if (l >= x.ab) r = i; }); return r; }
  function av(p, extra) { return Object.assign({}, STANDARD, p.avatar, { rang: rang(p) }, extra || {}); }
  function meister(p, mo) { const s = (p.stand || {})[mo.id]; if (!s) return false; const n = s.richtig + s.falsch; return s.stufe >= ZZ.maxStufe(mo, p.klasse) && n >= 15 && s.richtig / n >= 0.8; }
  function tageInFolge(S) {
    const d = new Date(); let n = 0;
    const key = x => x.toISOString().slice(0, 10);
    if (!(S.tage[key(d)] && S.tage[key(d)].a)) d.setDate(d.getDate() - 1);
    while (S.tage[key(d)] && S.tage[key(d)].a) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function alleAbzeichen() { return ABZEICHEN.concat(ZZ.extraAbzeichen); }
  function pruefeAbzeichen() {
    const neu = [];
    alleAbzeichen().forEach(b => { if (Z.P.abzeichen.indexOf(b.id) < 0 && b.ok(Z.P.statistik, Z.P)) { Z.P.abzeichen.push(b.id); Z.P.muenzen += b.m; neu.push(b); } });
    return neu;
  }
  /* Schlägt das Speichern fehl, einmal pro Sitzung einen Hinweis zeigen (Details im Elternbereich) */
  let gewarnt = false;
  function speichern() {
    const ok = ZZ.speichern();
    if (!ok && !gewarnt && G.sprechToast) { gewarnt = true; G.sprechToast('Achtung: Der Spielstand konnte nicht gespeichert werden.'); }
    return ok;
  }
  function level(xp) { let l = 1, n = 40; while (xp >= n) { xp -= n; l++; n = 40 + l * 15; } return { l, rest: xp, noetig: n }; }
  function gebiet(id) { Z.P.gebiete[id] = Z.P.gebiete[id] || { siege: 0, boss: false }; return Z.P.gebiete[id]; }
  function freigeschaltet(i) { return i === 0 || gebiet(GEBIETE[i - 1].id).boss; }
  function quest() { if (Z.P.quest.datum !== heute()) Z.P.quest = { datum: heute(), geloest: 0, abgeholt: false }; return Z.P.quest; }

  Object.assign(G, { alleAbzeichen, av, freigeschaltet, gebiet, heute, level, meister, migriere, neuesProfil, pruefeAbzeichen, quest, rang, speichern, tageInFolge });
})();
