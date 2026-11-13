/* =====================================================================
   ZAHLENZAUBER – Überraschungen
   Schillernde Monster, Schatztruhen auf der Karte, Fundstücke des Begleiters.
   ===================================================================== */
(function () {
  'use strict';
  const CHANCE = ZZ.balance.ueberraschung;   // Wahrscheinlichkeiten in balance.js

  const truhe = '<svg viewBox="0 0 64 56" aria-hidden="true"><defs><linearGradient id="trh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8a04a"/><stop offset="1" stop-color="#a8601f"/></linearGradient></defs>' +
    '<rect x="6" y="24" width="52" height="28" rx="5" fill="url(#trh)"/><path d="M6 26 Q6 6 32 6 Q58 6 58 26Z" fill="#c97a30"/><rect x="6" y="22" width="52" height="6" fill="#ffc93c"/><rect x="27" y="20" width="10" height="13" rx="2.5" fill="#ffe17a" stroke="#c98a00" stroke-width="1.5"/>' +
    '<path d="M14 10 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2Z" fill="#fff"/></svg>';

  ZZ.item({ kategorie: 'hut', id: 'kleeblatt', name: 'Glückskleeblatt', herkunft: 'Schatztruhe',
    zeichne: () => '<g transform="translate(76 34)">' + [0, 90, 180, 270].map(w => '<path transform="rotate(' + w + ')" d="M0 0 Q-7 -4 -6 -10 Q-2 -14 0 -9 Q2 -14 6 -10 Q7 -4 0 0Z" fill="#3fbf5a" stroke="#248a3b" stroke-width="1"/>').join('') + '<circle r="2" fill="#ffe17a"/></g><path d="M74 42 Q72 46 70 50" stroke="#248a3b" stroke-width="2" fill="none"/>' });

  ZZ.abzeichen({ id: 'glueckspilz', name: 'Glückspilz', text: 'Finde ein schillerndes Monster', z: '✦', farbe: '#ff8fc7', m: 20, ok: (S, P) => (P.schillernd || []).length >= 1 });
  ZZ.abzeichen({ id: 'schatzsucher', name: 'Schatzsucher', text: 'Öffne 5 Schatztruhen', z: '5', farbe: '#d9822b', m: 25, ok: (S, P) => (P.schaetze || 0) >= 5 });

  /* Schillerndes Monster: selten, bringt Extra-Münzen und einen Stern im Album */
  ZZ.bei('kampfStart', ctx => { if (Math.random() < CHANCE.schillernd) ctx.kampf.schillernd = true; });

  ZZ.bei('sieg', ctx => {
    const P = ctx.P, k = ctx.kampf;
    if (k.schillernd) {
      ctx.bonus += 15;
      P.schillernd = P.schillernd || [];
      if (P.schillernd.indexOf(k.artId) < 0) P.schillernd.push(k.artId);
      ctx.html.push('<p class="ueberraschung">Ein schillerndes Monster! +15 Bonus-Münzen und ein Stern im Album</p>');
    }
    const t = P.begleiter && P.haustiere[P.begleiter];
    if (t && ZZ.tiere.stufe(t.xp) >= 1 && Math.random() < CHANCE.fund) {
      const n = ZZ.h.zufall(5, 12), ort = ZZ.h.wahl(['im Gras', 'unter einem Stein', 'hinter einem Busch', 'in einer Pfütze', 'zwischen den Blumen']);
      ctx.bonus += n;
      ctx.html.push('<div class="fund">' + ZZ.tiere.bild(P.begleiter, t.xp, 'tier fund-bild') + '<span>Dein <b>' + ZZ.tiere.name(P.begleiter, t.xp) + '</b> hat ' + n + ' Münzen ' + ort + ' gefunden!</span></div>');
    }
    if (!P.schatz && Math.random() < CHANCE.truhe) {
      const g = ZZ.h.wahl(ctx.ui.freieGebiete());
      P.schatz = { gebiet: g.id };
      ctx.html.push('<p class="ueberraschung">Eine Schatztruhe ist ' + g.im + ' aufgetaucht! Schau auf die Karte.</p>');
    }
  });

  ZZ.bei('karte', ctx => {
    if (!ctx.P.schatz) return;
    const ziel = ctx.gebiete.find(x => x.g.id === ctx.P.schatz.gebiet);
    if (!ziel) return;
    const b = document.createElement('button');
    b.className = 'schatz'; b.innerHTML = truhe; b.setAttribute('aria-label', 'Schatztruhe öffnen');
    b.onclick = e => { e.stopPropagation(); oeffnen(ctx); };
    ziel.el.appendChild(b);
  });

  function oeffnen(ctx) {
    const P = ctx.P, ui = ctx.ui;
    P.schatz = null; P.schaetze = (P.schaetze || 0) + 1;
    const r = Math.random();
    let html;
    if (r < 0.15 && P.besitz.hut.indexOf('kleeblatt') < 0) {
      P.besitz.hut.push('kleeblatt');
      html = '<div class="sieg-bild">' + ZZ.kunst.avatar(ui.av(P, { hut: 'kleeblatt' }), 'avatar gross') + '</div><h2>Ein Glückskleeblatt!</h2><p>Ganz selten! Du findest es jetzt im Laden bei „Kopf“.</p>';
    } else if (r < 0.4 && P.begleiter && P.haustiere[P.begleiter]) {
      const vor = ZZ.tiere.stufe(P.haustiere[P.begleiter].xp);
      ui.tierWachsen(10);
      const nach = ZZ.tiere.stufe(P.haustiere[P.begleiter].xp);
      html = '<div class="sieg-bild">' + ZZ.tiere.bild(P.begleiter, P.haustiere[P.begleiter].xp, 'tier gross') + '</div><h2>Ein Zauberleckerli!</h2><p>Dein Tier wächst um 10 Punkte.</p>' + (nach > vor ? ui.entwicklungHtml(P.begleiter, vor, nach) : '');
    } else {
      const n = ZZ.h.zufall(15, 40);
      P.muenzen += n;
      html = '<div class="sieg-bild truhe-offen">' + truhe + '</div><h2>' + n + ' Münzen!</h2><p>Die Truhe war voller Gold.</p>';
    }
    const abz = ui.pruefeAbzeichen();
    abz.forEach(b => { html += '<div class="abz-neu">' + ZZ.kunst.medaille(b.farbe, b.z) + '<div><b>Abzeichen: ' + b.name + '</b><span>+' + b.m + ' Münzen</span></div></div>'; });
    ui.speichern(); ui.piep('sieg');
    const k = ui.overlay(html + '<div class="reihe"><button class="knopf" id="ok">Super!</button></div>');
    k.querySelector('#ok').onclick = () => { ui.schliesse(); ui.karte(); };
  }
})();
