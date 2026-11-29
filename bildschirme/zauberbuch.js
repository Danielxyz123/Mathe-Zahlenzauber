/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Zauberbuch (Rang, Statistik, Abzeichen)
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { RAENGE } = ZZ.welt;
  const $ = (...a) => G.$(...a);
  const alleAbzeichen = (...a) => G.alleAbzeichen(...a);
  const av = (...a) => G.av(...a);
  const esc = (...a) => G.esc(...a);
  const kopfzeile = (...a) => G.kopfzeile(...a);
  const level = (...a) => G.level(...a);
  const meister = (...a) => G.meister(...a);
  const rang = (...a) => G.rang(...a);
  const tageInFolge = (...a) => G.tageInFolge(...a);
  const zeige = (...a) => G.zeige(...a);

  /* ===== Zauberbuch: Rang, Statistik, Künste, Abzeichen ===== */
  function buch() {
    zeige('s-buch');
    kopfzeile('#kopf-b');
    const S = Z.P.statistik, lv = level(Z.P.xp), r = rang(Z.P), naechster = RAENGE[r + 1];
    let leiter = RAENGE.map((x, i) => '<div class="sprosse' + (i < r ? ' erreicht' : i === r ? ' aktuell' : ' kommt') + '">' + ZZ.kunst.avatar(av(Z.P, { rang: i }), 'avatar leiterbild') + '<b>' + x.name + '</b><span>ab Stufe ' + x.ab + '</span></div>').join('');
    $('#b-rang').innerHTML = '<div class="rang-kopf">' + ZZ.kunst.avatar(av(Z.P), 'avatar rangbild') + '<div class="rang-text"><span class="rang-eyebrow">Dein Rang</span><h2>' + RAENGE[r].name + '</h2><p>Stufe ' + lv.l + (naechster ? ' · noch ' + (naechster.ab - lv.l) + (naechster.ab - lv.l === 1 ? ' Stufe' : ' Stufen') + ' bis <b>' + naechster.name + '</b>' : ' · höchster Rang erreicht!') + '</p>' +
      (naechster ? '<div class="xpbalken gross"><span style="width:' + Math.round((lv.l - RAENGE[r].ab + lv.rest / lv.noetig) / (naechster.ab - RAENGE[r].ab) * 100) + '%"></span></div>' : '') + '</div></div><div class="leiter">' + leiter + '</div>';
    const quote = S.aufgaben ? Math.round(S.richtig / S.aufgaben * 100) : 0;
    const kacheln = [[S.aufgaben, 'Aufgaben gelöst'], [quote + ' %', 'richtig'], [S.besteSerie, 'längste Serie'], [S.siege, 'Monster besiegt'], [tageInFolge(S), 'Tage in Folge'], [Z.P.abzeichen.length + ' / ' + alleAbzeichen().length, 'Abzeichen']];
    $('#b-stats').innerHTML = kacheln.map(([w, t]) => '<div class="stat"><b>' + w + '</b><span>' + t + '</span></div>').join('');
    // Woche
    const tage = [], namen = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10); tage.push({ name: i === 0 ? 'Heute' : namen[d.getDay()], a: (S.tage[k] || {}).a || 0, r: (S.tage[k] || {}).r || 0, heute: i === 0 }); }
    const max = Math.max(15, ...tage.map(t => t.a));
    $('#b-woche').innerHTML = tage.map(t => '<div class="tag' + (t.heute ? ' heute' : '') + '"><em>' + (t.a || '') + '</em><div class="saeule"><span style="height:' + (t.a / max * 100) + '%"><i style="height:' + (t.a ? t.r / t.a * 100 : 0) + '%"></i></span></div><small>' + t.name + '</small></div>').join('');
    // Künste
    let k = '';
    Object.keys(ZZ.BEREICHE).forEach(b => {
      const ms = ZZ.aktiveModule(Z.P).filter(m => m.bereich === b);
      if (!ms.length) return;
      k += '<div class="kunst-gruppe"><h4>' + ZZ.BEREICHE[b].name + '</h4>' + ms.map(m => {
        const s = (Z.P.stand || {})[m.id], n = s ? s.richtig + s.falsch : 0;
        const sterne = !n ? 0 : meister(Z.P, m) ? 3 : Math.max(1, Math.round((s.stufe - 1) / Math.max(1, ZZ.maxStufe(m, Z.P.klasse) - 1) * 2) + (n >= 5 ? 1 : 0));
        return '<div class="kunst"><span class="kname">' + esc(m.titel) + '</span><span class="ksterne">' + [0, 1, 2].map(i => '<i class="' + (i < Math.min(3, sterne) ? 'voll' : '') + '"></i>').join('') + (meister(Z.P, m) ? '<em>Meister</em>' : '') + '</span></div>';
      }).join('') + '</div>';
    });
    $('#b-kuenste').innerHTML = k || '<p>Noch keine Module aktiv.</p>';
    // Abzeichen
    $('#b-abz-zahl').textContent = Z.P.abzeichen.length + ' von ' + alleAbzeichen().length;
    $('#b-abz').innerHTML = alleAbzeichen().map(b => { const hat = Z.P.abzeichen.indexOf(b.id) >= 0; return '<div class="abz' + (hat ? '' : ' offen') + '">' + ZZ.kunst.medaille(b.farbe, b.z, !hat) + '<b>' + b.name + '</b><span>' + b.text + '</span><em>' + (hat ? 'Geschafft' : '+' + b.m + ' Münzen') + '</em></div>'; }).join('');
  }


  Object.assign(G, { buch });
})();
