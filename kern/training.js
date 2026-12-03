/* =====================================================================
   ZAHLENZAUBER – Plus: Gezieltes Training als Trainingsmission
   Teil 1 (rein, auch im Elternportal): Einstellung, Ziele, Fortschritt.
   Teil 2 (nur im Spiel): Missionskarte auf der Karte, Missionskampf, Pflicht-Mission, Beimischen.

   Einstellung (Eltern, eltern_einstellungen.kinder[id].training):
     { auftraege: [{ id, modul, ziel, erstellt }],   ziel = Stufe, die erreicht werden soll
       auto: bool,          ohne offenen Auftrag: Schwächen aus der Auswertung (kern/lernstand.js) üben
       pflicht: bool,       jeden Tag zuerst eine Mission, dann normale Kämpfe
       beimischen: 0 | 20 } Prozent Trainingsaufgaben in normalen Kämpfen (nie bei Boss/Event)
   Spielstand (Kind, P.training, wird mit dem Konto abgeglichen):
     { erreicht: { auftragId: ms }, missionen: { 'YYYY-MM-DD': Anzahl } }
   Ziel erreicht = Stufe über dem Ziel, oder auf der Zielstufe 4 der letzten 5 richtig.
   Andockpunkte: engine 'modulVorrang', kampf 'kampfVorher' / 'kampfStart' / 'arena' / 'antwort' / 'sieg', 'karte'.
   ===================================================================== */
(function () {
  'use strict';
  const KONFIG = {
    missionAufgaben: 8,     // Lebenspunkte des Missionsgegners = richtige Aufgaben bis zum Sieg
    bonusMuenzen: 15,       // Extra-Münzen für eine geschaffte Mission
    autoThemen: 2,          // so viele Schwächen übt die Automatik gleichzeitig
    maxAuftraege: 4,        // so viele offene Aufträge höchstens
    beimischen: [0, 20],    // Auswahl im Portal (Prozent)
    zielQuote: [4, 5]       // auf der Zielstufe: 4 von 5 richtig
  };
  const STANDARD = { auftraege: [], auto: true, pflicht: false, beimischen: 0 };

  const modulVon = id => (ZZ.module || []).filter(m => m.id === id)[0] || null;
  const titel = id => { const m = modulVon(id); return m ? m.titel : id; };
  const tagHeute = () => new Date().toISOString().slice(0, 10);     // wie statistik.tage

  /* Einstellung vervollständigen (auch alte Form { modus, module, anteil } übernehmen) */
  function einstellung(r) {
    const roh = (r && r.training) || {};
    const t = Object.assign({}, STANDARD, roh);
    if (roh.modus) {                                         // Format vom 03.12.2026 (vor der Mission)
      t.auto = roh.modus === 'auto';
      t.auftraege = roh.modus === 'eigene' && Array.isArray(roh.module) ? roh.module.map(id => ({ id: 'a' + id, modul: id, ziel: 0, erstellt: 0 })) : [];
      delete t.modus; delete t.module; delete t.anteil;
    }
    if (!Array.isArray(t.auftraege)) t.auftraege = [];
    t.auftraege = t.auftraege.filter(a => a && a.modul && modulVon(a.modul));
    t.beimischen = KONFIG.beimischen.indexOf(Number(t.beimischen)) >= 0 ? Number(t.beimischen) : 0;
    t.auto = t.auto !== false; t.pflicht = !!t.pflicht;
    return t;
  }

  /* Zielstufe für ein neues Ziel: die jetzt erreichbare Stufe */
  function zielFuer(profil, modulId) { const m = modulVon(modulId); return m && ZZ.maxStufe ? ZZ.maxStufe(m, profil) : 1; }

  function fortschritt(profil, auftrag) {
    const s = (profil.stand || {})[auftrag.modul] || {}, ziel = auftrag.ziel || zielFuer(profil, auftrag.modul);
    const stufe = s.stufe || 0, v = Array.isArray(s.verlauf) ? s.verlauf : [];
    const treffer = v.reduce((a, b) => a + b, 0);
    const schonErreicht = !!(profil.training && profil.training.erreicht && profil.training.erreicht[auftrag.id]);
    const erreicht = schonErreicht || stufe > ziel || (stufe >= ziel && v.length >= KONFIG.zielQuote[1] && treffer >= KONFIG.zielQuote[0]);
    // Balken: jede Stufe ein Stück, auf der Zielstufe zählen die Treffer
    const teil = stufe >= ziel ? Math.min(1, treffer / KONFIG.zielQuote[0]) : 0;
    const anteil = erreicht ? 1 : Math.max(0, Math.min(0.99, (Math.min(stufe, ziel) - 1 + teil) / Math.max(1, ziel)));
    return { stufe, ziel, anteil, erreicht, erreichtAm: schonErreicht ? profil.training.erreicht[auftrag.id] : null };
  }

  /* Was übt die Mission gerade? [{ modul, auftrag|null, f }] – offene Aufträge, sonst (auto) Schwächen */
  function themen(profil, r) {
    const t = einstellung(r);
    const offen = t.auftraege.map(a => ({ modul: a.modul, auftrag: a, f: fortschritt(profil, a) })).filter(x => !x.f.erreicht);
    if (offen.length || !t.auto || !ZZ.lernstand) return offen;
    let ids = [];
    try { ids = ZZ.lernstand.analysieren(profil).trainingVorschlag.slice(0, KONFIG.autoThemen); } catch (e) { ids = []; }
    return ids.map(id => { const a = { id: 'auto-' + id, modul: id, ziel: zielFuer(profil, id) }; return { modul: id, auftrag: null, f: fortschritt(profil, a) }; });
  }
  const missionenAm = (profil, tag) => (profil.training && profil.training.missionen && profil.training.missionen[tag]) || 0;

  window.ZZ = window.ZZ || {};
  ZZ.training = { KONFIG, STANDARD, einstellung, zielFuer, fortschritt, themen, titel, missionenAm };

  /* ===================== Teil 2: im Spiel ===================== */
  if (!ZZ.spiel || !ZZ.bei) return;
  const G = ZZ.spiel, Z = G.zustand;
  const regel = P => G.spielzeiten && P ? G.spielzeiten.regelFuer(P) : null;      // null = kein Plus
  function speicherTeil(P) {
    P.training = P.training && typeof P.training === 'object' ? P.training : {};
    P.training.erreicht = P.training.erreicht || {}; P.training.missionen = P.training.missionen || {};
    return P.training;
  }
  // Themen-Merker, damit die Auswertung nicht bei jeder Aufgabe neu läuft
  const merk = { pid: null, zeit: 0, liste: [] };
  function aktuelleThemen(P, frisch) {
    const r = regel(P); if (!r) return [];
    if (frisch || merk.pid !== P.id || Date.now() - merk.zeit > 60000) { merk.pid = P.id; merk.zeit = Date.now(); merk.liste = themen(P, r); }
    return merk.liste;
  }
  const pflichtOffen = P => { const r = regel(P); return !!(r && einstellung(r).pflicht && aktuelleThemen(P).length && !missionenAm(P, tagHeute())); };

  /* Mission starten: Gebiet passend zum ersten Thema (sonst das zuletzt freigeschaltete) */
  function missionStarten() {
    const P = Z.P, liste = aktuelleThemen(P, true); if (!liste.length) return;
    const frei = ZZ.ui && ZZ.ui.freieGebiete ? ZZ.ui.freieGebiete() : [];
    if (!frei.length) return;
    const m = modulVon(liste[0].modul);
    const g = frei.filter(x => m && x.bereiche.indexOf(m.bereich) >= 0).pop() || frei[frei.length - 1];
    G.starteKampf(g, false, { mission: { ids: liste.map(x => x.modul), auftraege: liste.filter(x => x.auftrag).map(x => x.auftrag.id), erreicht: [] } });
  }

  /* Missionskarte über dem Tagesauftrag */
  ZZ.bei('karte', ctx => {
    const alt = document.getElementById('trainingsmission'); if (alt) alt.remove();
    const P = ctx.P, liste = P ? aktuelleThemen(P, true) : [];
    if (!liste.length) return;
    const heute = missionenAm(P, tagHeute()), pflicht = pflichtOffen(P);
    const d = G.el('div', 'quest mission');
    d.id = 'trainingsmission';
    d.innerHTML = '<div class="quest-text"><b>🎯 Trainingsmission</b><span>' + (pflicht ? 'Heute zuerst die Mission – dann geht es frei weiter!' : heute ? 'Heute geschafft ✓ – gern noch eine!' : 'Werde stärker in:') + '</span>' +
      '<div class="mission-themen">' + liste.map(x => '<div class="mission-thema"><em>' + G.esc(titel(x.modul)) + '</em><div class="quest-balken"><span style="width:' + Math.round(100 * x.f.anteil) + '%"></span></div></div>').join('') + '</div></div>' +
      '<button class="knopf gruen" id="mission-los">Mission starten</button>';
    const q = document.getElementById('quest'); q.parentNode.insertBefore(d, q);
    d.querySelector('#mission-los').onclick = missionStarten;
  });

  /* Pflicht: normale Kämpfe erst nach der Mission des Tages */
  ZZ.bei('kampfVorher', ctx => {
    if (ctx.abbrechen || (ctx.extra && ctx.extra.mission) || !pflichtOffen(ctx.P)) return;
    ctx.abbrechen = true;
    const k = G.overlay('<h2>🎯 Erst die Mission!</h2><p>Heute steht zuerst deine Trainingsmission an. Danach kannst du frei kämpfen.</p><div class="reihe"><button class="knopf gruen" id="m-los">Mission starten</button><button class="knopf hell" id="m-zu">Später</button></div>');
    k.querySelector('#m-zu').onclick = G.schliesseOverlay;
    k.querySelector('#m-los').onclick = () => { G.schliesseOverlay(); missionStarten(); };
  });

  ZZ.bei('kampfStart', ctx => {
    if (!ctx.kampf.mission) return;
    ctx.kampf.hp = ctx.kampf.hpMax = KONFIG.missionAufgaben;
  });
  ZZ.bei('arena', ctx => {
    if (!ctx.kampf.mission) return;
    const m = G.el('div', 'missionsmarke', '🎯 Trainingsmission'); ctx.arena.appendChild(m);
  });

  /* Aufgabenwahl: in der Mission nur Missionsthemen, sonst optional beimischen */
  ZZ.bei('modulVorrang', ctx => {
    const K = Z.kampf;
    if (K && K.mission) { ctx.ids = K.mission.ids; ctx.anteil = 1; return; }
    if (!K || K.boss || K.event || !ctx.profil) return;
    const r = regel(ctx.profil), t = r && einstellung(r);
    if (!t || !t.beimischen) return;
    const liste = aktuelleThemen(ctx.profil); if (!liste.length) return;
    ctx.ids = liste.map(x => x.modul); ctx.anteil = t.beimischen / 100; ctx.hinweis = '🎯 Trainingsaufgabe.';
  });

  /* Ziel erreicht? Nach jeder Antwort in einem Trainingsthema prüfen */
  ZZ.bei('antwort', ctx => {
    const P = ctx.P, a = ctx.aufgabe; if (!P || !a || !a.modul) return;
    const r = regel(P); if (!r) return;
    einstellung(r).auftraege.forEach(auf => {
      if (auf.modul !== a.modul.id) return;
      const T = speicherTeil(P); if (T.erreicht[auf.id]) return;
      if (fortschritt(P, auf).erreicht) {
        T.erreicht[auf.id] = Date.now(); merk.zeit = 0;
        if (Z.kampf && Z.kampf.mission) Z.kampf.mission.erreicht.push(auf.modul);
        else if (G.sprechToast) G.sprechToast('🏆 Ziel erreicht: ' + titel(auf.modul) + '!');
      }
    });
  });

  ZZ.bei('sieg', ctx => {
    const M = ctx.kampf && ctx.kampf.mission; if (!M) return;
    const T = speicherTeil(ctx.P), tag = tagHeute();
    T.missionen[tag] = (T.missionen[tag] || 0) + 1;
    Object.keys(T.missionen).sort().slice(0, -60).forEach(k => { delete T.missionen[k]; });
    ctx.bonus += KONFIG.bonusMuenzen; merk.zeit = 0;
    ctx.html.push('<p class="mission-sieg">🎯 Trainingsmission geschafft! +' + KONFIG.bonusMuenzen + ' Münzen</p>');
    M.erreicht.forEach(id => ctx.html.push('<p class="mission-sieg">🏆 Ziel erreicht: ' + G.esc(titel(id)) + '!</p>'));
  });

  G.training = { aktuelleThemen, missionStarten, pflichtOffen };
})();
