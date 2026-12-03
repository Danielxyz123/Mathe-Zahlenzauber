/* =====================================================================
   ZAHLENZAUBER – Meisterprüfungen: Inhalt ohne Ende
   Ist eine Welt befreit, gibt es dort Meisterprüfungen: der Boss kommt stärker zurück,
   jede geschaffte Prüfung hebt die Meisterstufe der Welt (P.gebiete[id].meister) um eins.
   Keine Obergrenze – die Lebenspunkte wachsen bis balance.meister.hpMax, danach bleibt es schaffbar.
   Nur über Andockpunkte angebunden (karte, kampfStart, arena, sieg), Zahlen in kern/balance.js.
   ===================================================================== */
(function () {
  'use strict';
  const M = ZZ.balance.meister;
  const W = ZZ.welt;
  const stufeVon = (P, g) => ((P.gebiete || {})[g.id] || {}).meister || 0;
  const summe = P => W.GEBIETE.reduce((n, g) => n + stufeVon(P, g), 0);

  /* Rechnung (auch für Tests) */
  const hpFuer = (g, stufe) => Math.min(M.hpMax, g.hp.boss + M.hpPlus * stufe);
  const muenzenFuer = stufe => Math.min(M.muenzenMax, M.muenzen + M.muenzenProStufe * (stufe - 1));
  ZZ.meister = { stufeVon, summe, hpFuer, muenzenFuer };

  ZZ.abzeichen({ id: 'meister1', name: 'Erste Meisterprüfung', text: 'Schaffe eine Meisterprüfung', z: 'M', farbe: '#d9a400', m: 20, ok: (S, P) => summe(P) >= 1 });
  ZZ.abzeichen({ id: 'meisterAlle', name: 'Meister aller Welten', text: 'Schaffe in jeder Welt eine Meisterprüfung', z: 'M★', farbe: '#b88600', m: 100, ok: (S, P) => W.GEBIETE.every(g => stufeVon(P, g) >= 1) });
  ZZ.abzeichen({ id: 'grossmeister', name: 'Großmeister', text: 'Sammle 25 Meisterstufen', z: '25', farbe: '#8a6400', m: 150, ok: (S, P) => summe(P) >= 25 });

  /* Karte: Knopf und Stufe bei befreiten Welten */
  ZZ.bei('karte', ctx => {
    const P = ctx.P; if (!P) return;
    ctx.gebiete.forEach(x => {
      const st = (P.gebiete || {})[x.g.id];
      if (!st || !st.boss) return;
      const n = st.meister || 0;
      const krone = x.el.querySelector('.krone'); if (krone && n) krone.textContent = '⭐ Meister ' + n;
      const kn = x.el.querySelector('.gebiet-knoepfe'); if (!kn) return;
      const b = ZZ.spiel.el('button', 'knopf gold', '⭐ Meisterprüfung ' + (n + 1));
      b.onclick = () => ZZ.spiel.starteKampf(x.g, true, { meister: n + 1 });
      kn.appendChild(b);
    });
  });

  ZZ.bei('kampfStart', ctx => {
    const e = ctx.kampf.extra; if (!e || !e.meister) return;
    ctx.kampf.hp = ctx.kampf.hpMax = hpFuer(ctx.kampf.g, e.meister);
  });
  ZZ.bei('arena', ctx => {
    const e = ctx.kampf.extra; if (!e || !e.meister) return;
    ctx.arena.appendChild(ZZ.spiel.el('div', 'missionsmarke', '⭐ Meisterprüfung ' + e.meister));
  });
  ZZ.bei('sieg', ctx => {
    const e = ctx.kampf.extra; if (!e || !e.meister) return;
    const st = ctx.P.gebiete[ctx.kampf.g.id] = ctx.P.gebiete[ctx.kampf.g.id] || { siege: 0, boss: true };
    if (e.meister <= (st.meister || 0)) return;                 // schon geschafft (z. B. doppelt gestartet)
    st.meister = e.meister;
    const m = muenzenFuer(e.meister); ctx.bonus += m;
    ctx.html.push('<p class="neu-tier">⭐ Meisterstufe ' + e.meister + ' ' + ctx.kampf.g.im + ' geschafft! +' + m + ' Münzen</p>');
  });
})();
