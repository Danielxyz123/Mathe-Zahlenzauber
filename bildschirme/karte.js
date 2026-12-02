/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Karte mit Gebieten und Tagesauftrag
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { MONSTER, GEBIETE } = ZZ.welt;
  const SIEGE_FUER_BOSS = B.karte.siegeFuerBoss;
  const QUEST_ZIEL = B.tagesauftrag.ziel;
  const $ = (...a) => G.$(...a);
  const el = (...a) => G.el(...a);
  const erstesEi = (...a) => G.erstesEi(...a);
  const freigeschaltet = (...a) => G.freigeschaltet(...a);
  const gebiet = (...a) => G.gebiet(...a);
  const heute = (...a) => G.heute(...a);
  const kopfzeile = (...a) => G.kopfzeile(...a);
  const overlay = (...a) => G.overlay(...a);
  const piep = (...a) => G.piep(...a);
  const quest = (...a) => G.quest(...a);
  const schliesseOverlay = (...a) => G.schliesseOverlay(...a);
  const speichern = (...a) => G.speichern(...a);
  const starteKampf = (...a) => G.starteKampf(...a);
  const truheSvg = (...a) => G.truheSvg(...a);
  const zeige = (...a) => G.zeige(...a);
  const TON = G.TON;

  function karte() {
    zeige('s-karte');
    kopfzeile();
    if (!Object.keys(Z.P.haustiere).length && Z.P.eiSpaeter !== heute()) setTimeout(erstesEi, 250);
    const q = quest();
    const qp = Math.min(q.geloest, QUEST_ZIEL);
    $('#quest').innerHTML = '<div class="quest-text"><b>Tagesauftrag</b><span>' + (q.abgeholt ? 'Erledigt! Morgen gibt es einen neuen.' : 'Löse heute ' + QUEST_ZIEL + ' Aufgaben') + '</span></div>' +
      '<div class="quest-balken"><span style="width:' + (qp / QUEST_ZIEL * 100) + '%"></span><em>' + qp + ' / ' + QUEST_ZIEL + '</em></div>' +
      (qp >= QUEST_ZIEL && !q.abgeholt ? '<button class="knopf gold" id="quest-hol">Truhe öffnen</button>' : '');
    const qh = $('#quest-hol');
    if (qh) qh.onclick = () => { q.abgeholt = true; Z.P.muenzen += B.tagesauftrag.muenzen; piep(TON.sieg); speichern(); overlay('<div class="truhe">' + truheSvg() + '</div><h2>' + B.tagesauftrag.muenzen + ' Münzen!</h2><p>Super gemacht heute.</p><button class="knopf" id="ok">Weiter</button>').querySelector('#ok').onclick = () => { schliesseOverlay(); karte(); }; };

    const k = $('#gebiete'); k.innerHTML = '';
    const gebietKarten = [];
    GEBIETE.forEach((g, i) => {
      const st = gebiet(g.id), frei = freigeschaltet(i);
      const n = ZZ.aktiveModule(Z.P, g.bereiche).filter(m => g.bereiche.indexOf(m.bereich) >= 0).length;
      const b = el('div', 'gebiet g-' + g.id + (frei ? '' : ' zu'));
      const sterne = st.boss ? SIEGE_FUER_BOSS : Math.min(st.siege, SIEGE_FUER_BOSS);
      b.innerHTML =
        '<div class="gebiet-bild">' + ZZ.kunst.monster(MONSTER[g.monster[0]], 'monster klein') + ZZ.kunst.monster(MONSTER[g.boss], 'monster klein boss' + (st.boss ? ' besiegt' : '')) + '</div>' +
        '<div class="gebiet-text"><h3>' + g.name + '</h3><p>' + g.text + (n ? '' : ' · gemischte Aufgaben') + '</p>' +
        '<div class="fortschritt">' + Array.from({ length: SIEGE_FUER_BOSS }, (_, j) => '<i class="' + (j < sterne ? 'voll' : '') + '"></i>').join('') + (st.boss ? '<span class="krone">Boss besiegt</span>' : '') + '</div></div>' +
        '<div class="gebiet-knoepfe"></div>' + (frei ? '' : '<div class="schloss">Besiege erst den Boss ' + GEBIETE[i - 1].im + '</div>');
      if (frei) {
        const kn = b.querySelector('.gebiet-knoepfe');
        const go = el('button', 'knopf', 'Kämpfen'); go.onclick = () => starteKampf(g, false); kn.appendChild(go);
        if (st.boss || st.siege >= SIEGE_FUER_BOSS) { const bo = el('button', 'knopf rot', st.boss ? 'Boss nochmal' : 'Boss!'); bo.onclick = () => starteKampf(g, true); kn.appendChild(bo); }
      }
      b.style.backgroundImage = ZZ.kunst.szeneHintergrund(g.id);   // Landschaft als Hintergrund (Safari 15)
      k.appendChild(b);
      gebietKarten.push({ g, el: b, frei });
    });
    ZZ.ausloesen('karte', { P: Z.P, banner: $('#event-banner'), gebiete: gebietKarten.filter(x => x.frei), ui: ZZ.ui });
  }

  Object.assign(G, { karte });
})();
