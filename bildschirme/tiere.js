/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Tiere, neue Tiere, Monster-Album
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { MONSTER, GEBIETE } = ZZ.welt;
  const EI_PREIS = B.tiere.eiPreis;
  const FUTTER_PREIS = B.tiere.futterPreis;
  const FUTTER_XP = B.tiere.futterXp;
  const FUTTER_PRO_TAG = B.tiere.futterProTag;
  const $ = (...a) => G.$(...a);
  const el = (...a) => G.el(...a);
  const entwicklungHtml = (...a) => G.entwicklungHtml(...a);
  const heute = (...a) => G.heute(...a);
  const karte = (...a) => G.karte(...a);
  const kopfzeile = (...a) => G.kopfzeile(...a);
  const muenzIcon = (...a) => G.muenzIcon(...a);
  const overlay = (...a) => G.overlay(...a);
  const piep = (...a) => G.piep(...a);
  const pruefeAbzeichen = (...a) => G.pruefeAbzeichen(...a);
  const schliesseOverlay = (...a) => G.schliesseOverlay(...a);
  const speichern = (...a) => G.speichern(...a);
  const sprechToast = (...a) => G.sprechToast(...a);
  const zeige = (...a) => G.zeige(...a);
  const TON = G.TON;

  /* ===== Tiere: eigene Begleiter, neue Tiere, Monster-Album ===== */
  function tiere() {
    zeige('s-tiere');
    kopfzeile('#kopf-t');
    const arten = Object.keys(ZZ.tiere.ARTEN);
    const meine = arten.filter(a => Z.P.haustiere[a]);
    const c = $('#t-meine'); c.innerHTML = '';
    if (!meine.length) c.innerHTML = '<p class="leer">Du hast noch kein Tier. Such dir unten ein Tier aus – das erste ist geschenkt!</p>';
    const fut = futterHeute();
    meine.forEach(a => {
      const t = Z.P.haustiere[a], f = ZZ.tiere.fortschritt(t.xp), A = ZZ.tiere.ARTEN[a];
      const text = f.st === 6 ? 'Voll entwickelt!' : f.st === 0 ? 'Noch ' + f.rest + ' richtige Antworten ' + ZZ.tiere.TEXT.bisStart(a) : 'Noch ' + f.rest + ' bis ' + A.namen[f.st + 1];
      const karte = el('div', 'haustier' + (Z.P.begleiter === a ? ' an' : ''));
      karte.innerHTML = '<button class="ht-bild" aria-label="Entwicklung ansehen">' + ZZ.tiere.bild(a, t.xp, 'tier gross') + '</button>' +
        '<div class="ht-info"><b>' + A.namen[f.st] + '</b><div class="stufenpunkte">' + ZZ.tiere.STUFEN.map((n, i) => '<i class="' + (i <= f.st ? 'voll' : '') + '" title="' + ZZ.tiere.stufenName(a, i) + '"></i>').join('') + '</div>' +
        '<div class="xpbalken"><span style="width:' + Math.round(f.anteil * 100) + '%"></span></div><small>' + text + '</small>' +
        '<div class="ht-knoepfe"><button class="knopf ' + (Z.P.begleiter === a ? 'gruen' : '') + ' klein" data-mit>' + (Z.P.begleiter === a ? 'Begleitet dich' : 'Mitnehmen') + '</button>' +
        (f.st < 6 ? '<button class="knopf hell klein" data-futter>Füttern ' + muenzIcon(16) + FUTTER_PREIS + '</button>' : '') + '</div></div>';
      karte.querySelector('.ht-bild').onclick = () => entwicklungAnsehen(a);
      karte.querySelector('[data-mit]').onclick = () => { Z.P.begleiter = a; speichern(); tiere(); };
      const fb = karte.querySelector('[data-futter]');
      if (fb) fb.onclick = () => {
        if (fut.n >= FUTTER_PRO_TAG) { sprechToast((meine.length > 1 ? 'Deine Tiere sind' : 'Dein Tier ist') + ' für heute satt. Morgen wieder!'); return; }
        if (Z.P.muenzen < FUTTER_PREIS) { sprechToast('Dir fehlen noch ' + (FUTTER_PREIS - Z.P.muenzen) + ' Münzen'); return; }
        const vor = ZZ.tiere.stufe(t.xp);
        Z.P.muenzen -= FUTTER_PREIS; t.xp += FUTTER_XP; fut.n++; piep(TON.kauf);
        const nach = ZZ.tiere.stufe(t.xp);
        pruefeAbzeichen(); speichern();
        if (nach > vor) { const k = overlay(entwicklungHtml(a, vor, nach) + '<div class="reihe"><button class="knopf" id="ok">Super!</button></div>'); k.querySelector('#ok').onclick = () => { schliesseOverlay(); tiere(); }; piep(TON.sieg); }
        else { sprechToast('Mmh, lecker! +' + FUTTER_XP + ' Wachstum'); tiere(); }
      };
      c.appendChild(karte);
    });
    $('#t-futter').textContent = 'Füttern: noch ' + Math.max(0, FUTTER_PRO_TAG - fut.n) + ' von ' + FUTTER_PRO_TAG + ' heute';
    // Eier
    const e = $('#t-eier'); e.innerHTML = '';
    const preis = meine.length ? EI_PREIS : 0;
    arten.filter(a => !Z.P.haustiere[a]).forEach(a => {
      const art = ZZ.tiere.ARTEN[a];
      const b = el('button', 'ei-karte', ZZ.tiere.bild(a, 0, 'tier ei') + '<span class="iname">' + art.namen[0] + '</span><span class="preis">' + (preis ? muenzIcon() + preis : 'Geschenkt!') + '</span>');
      b.onclick = () => eiKaufen(a, preis);
      e.appendChild(b);
    });
    if (!e.children.length) e.innerHTML = '<p class="leer">Du hast alle Tierarten!</p>';
    // Monster-Album
    const m = $('#t-liste'); m.innerHTML = '';
    const gesamt = Object.keys(MONSTER).length + ZZ.events.reduce((n, ev) => n + Object.keys(ev.monster).length, 0);
    $('#t-zahl').textContent = Z.P.tiere.length + ' von ' + gesamt + ((Z.P.schillernd || []).length ? ' · ✦ ' + Z.P.schillernd.length + ' schillernd' : '');
    GEBIETE.forEach(g => {
      g.monster.concat([g.boss]).forEach(id => {
        const hat = Z.P.tiere.indexOf(id) >= 0, mo = MONSTER[id];
        m.appendChild(albumKarte(id, mo, g.name));
      });
    });
    ZZ.events.forEach(ev => Object.keys(ev.monster).forEach(id => m.appendChild(albumKarte(id, ev.monster[id], 'Event: ' + ev.titel))));
    ZZ.ausloesen('tiere', { P: Z.P, ui: ZZ.ui });   // Erweiterungen (z. B. Zauberwesen) zeichnen ihren Abschnitt
  }
  function albumKarte(id, mo, herkunft) {
    const hat = Z.P.tiere.indexOf(id) >= 0, glanz = (Z.P.schillernd || []).indexOf(id) >= 0;
    return el('div', 'tier-album' + (hat ? '' : ' unbekannt') + (glanz ? ' glanz' : ''), ZZ.kunst.monster(mo, 'monster tierbild' + (glanz ? ' schillernd' : '')) + '<span class="iname">' + (glanz ? '✦ ' : '') + (hat ? mo.name : '???') + '</span><span class="preis">' + herkunft + '</span>');
  }
  function futterHeute() { if (Z.P.futter.datum !== heute()) Z.P.futter = { datum: heute(), n: 0 }; return Z.P.futter; }

  function eiKaufen(a, preis) {
    if (Z.P.muenzen < preis) { sprechToast('Dir fehlen noch ' + (preis - Z.P.muenzen) + ' Münzen'); return; }
    Z.P.muenzen -= preis; Z.P.haustiere[a] = { xp: 0 }; Z.P.begleiter = a;
    piep(TON.kauf); pruefeAbzeichen(); speichern();
    const k = overlay('<div class="sieg-bild">' + ZZ.tiere.bild(a, 0, 'tier gross') + '</div><h2>' + ZZ.tiere.ARTEN[a].namen[0] + '</h2><p>' + ZZ.tiere.TEXT.start(a) + '</p><div class="reihe"><button class="knopf" id="ok">Los geht\'s</button></div>');
    k.querySelector('#ok').onclick = () => { schliesseOverlay(); if (!$('#s-tiere').hidden) tiere(); else karte(); };
  }

  function erstesEi() {
    const arten = Object.keys(ZZ.tiere.ARTEN);
    const k = overlay('<h2>Such dir ein Tier aus!</h2><p>Es begleitet dich in jeden Kampf und wächst mit jeder richtigen Antwort.</p><div class="ei-wahl">' +
      arten.map(a => '<button class="ei-karte" data-art="' + a + '">' + ZZ.tiere.bild(a, 0, 'tier ei') + '<span class="iname">' + ZZ.tiere.ARTEN[a].kurz + '</span></button>').join('') + '</div><button class="zurueck dunkel" id="spaeter">Später</button>', 'fest breit');
    k.querySelectorAll('[data-art]').forEach(b => b.onclick = () => eiKaufen(b.dataset.art, 0));
    k.querySelector('#spaeter').onclick = () => { Z.P.eiSpaeter = heute(); speichern(); schliesseOverlay(); };
  }

  function entwicklungAnsehen(a) {
    const t = Z.P.haustiere[a], st = ZZ.tiere.stufe(t.xp), A = ZZ.tiere.ARTEN[a];
    const k = overlay('<h2>' + A.namen[st] + '</h2><p>So entwickelt sich dein Tier:</p><div class="ent-reihe">' +
      A.namen.map((n, i) => '<div class="ent-stufe' + (i <= st ? ' erreicht' : '') + (i === st ? ' jetzt' : '') + '">' + ZZ.tiere.bild(a, ZZ.tiere.STUFEN_XP[i], 'tier mini', i) + '<b>' + (i <= st || i === st + 1 ? n : '???') + '</b><span>' + ZZ.tiere.stufenName(a, i) + '</span></div>').join('') +
      '</div><div class="reihe"><button class="knopf" id="ok">Schließen</button></div>', 'breit');
    k.querySelector('#ok').onclick = schliesseOverlay;
  }


  Object.assign(G, { albumKarte, eiKaufen, entwicklungAnsehen, erstesEi, futterHeute, tiere });
})();
