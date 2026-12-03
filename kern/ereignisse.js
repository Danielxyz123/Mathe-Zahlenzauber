/* =====================================================================
   ZAHLENZAUBER – Event-System für Jahreszeiten-Events
   Die Events selbst liegen in events/*.js und melden sich mit ZZ.event({...}) an.
   Diese Datei enthält nur die allgemeine Logik und hängt sich über
   Andockpunkte (ZZ.bei) ins Spiel.
   ===================================================================== */
(function () {
  'use strict';
  const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const md = d => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  function inZeitraum(ev, d) {
    const x = md(d);
    return ev.von <= ev.bis ? (x >= ev.von && x <= ev.bis) : (x >= ev.von || x <= ev.bis);
  }
  function saisonJahr(ev, d) { return (ev.von > ev.bis && md(d) <= ev.bis) ? d.getFullYear() - 1 : d.getFullYear(); }
  function datumText(mmtt) { const [m, t] = mmtt.split('-').map(Number); return t + '. ' + MONATE[m - 1]; }

  /* Aktives Event: im Elternbereich lässt sich eines zum Testen erzwingen */
  ZZ.aktivesEvent = function () {
    const test = ZZ.daten.eventTest;
    if (test === 'aus') return null;
    if (test) return ZZ.events.find(e => e.id === test) || null;
    return ZZ.events.find(e => inZeitraum(e, new Date())) || null;
  };
  /* Fortschritt pro Event und Saison, damit es jedes Jahr neu beginnt */
  function stand(P, ev) {
    P.events = P.events || {};
    const k = ev.id + '-' + saisonJahr(ev, new Date());
    return P.events[k] = P.events[k] || { punkte: 0, belohnt: [] };
  }
  ZZ.eventStand = stand;

  function itemVon(b) { return ZZ.items.find(i => i.id === b.id && i.kategorie === b.kategorie); }
  function belohnungName(b) { if (b.typ === 'muenzen') return b.wert + ' Münzen'; const it = itemVon(b); return it ? it.name : b.id; }
  function belohnungBild(b, P, ui) { return b.typ === 'muenzen' ? ui.muenzIcon(40) : ZZ.kunst.avatar(ui.av(P, { [b.kategorie]: b.id }), 'avatar belohnungsbild'); }
  function naechste(ev, s) { return ev.belohnungen.find((b, i) => s.belohnt.indexOf(i) < 0) || null; }

  function belohnen(P, ev) {
    const s = stand(P, ev), neu = [];
    ev.belohnungen.forEach((b, i) => {
      if (s.punkte < b.ab || s.belohnt.indexOf(i) >= 0) return;
      s.belohnt.push(i);
      if (b.typ === 'muenzen') P.muenzen += b.wert;
      else if (P.besitz[b.kategorie] && P.besitz[b.kategorie].indexOf(b.id) < 0) P.besitz[b.kategorie].push(b.id);
      neu.push(b);
    });
    return neu;
  }

  /* Wetter-Effekt (Schnee, Blätter …) – reines CSS, siehe .wetter in index.html */
  ZZ.wetter = function (el, art, anzahl) {
    const w = document.createElement('div');
    w.className = 'wetter ' + art;
    for (let i = 0; i < (anzahl || 16); i++) {
      const t = document.createElement('i');
      t.style.left = Math.round(Math.random() * 100) + '%';
      t.style.animationDelay = (-Math.random() * 8).toFixed(2) + 's';
      t.style.animationDuration = (5 + Math.random() * 5).toFixed(2) + 's';
      t.style.setProperty('--g', (0.6 + Math.random() * 0.8).toFixed(2));
      w.appendChild(t);
    }
    el.appendChild(w);
  };

  /* ---------- Andockpunkte ---------- */
  ZZ.bei('kampfStart', ctx => {
    const ev = ZZ.aktivesEvent();
    if (!ev || ctx.kampf.boss || ctx.kampf.mission || !Object.keys(ev.monster).length) return;   // Missionen behalten ihre Länge
    if (Math.random() < ev.monsterChance) {
      const id = ZZ.h.wahl(Object.keys(ev.monster));
      ctx.kampf.artId = id; ctx.kampf.art = ev.monster[id]; ctx.kampf.event = ev.id;
    }
  });

  ZZ.bei('arena', ctx => { const ev = ZZ.aktivesEvent(); if (ev && ev.wetter) ZZ.wetter(ctx.arena, ev.wetter); });

  ZZ.bei('richtig', ctx => {
    const ev = ZZ.aktivesEvent(); if (!ev) return;
    stand(ctx.P, ev).punkte += ctx.kampf.event ? 2 : 1;
    belohnen(ctx.P, ev).forEach(b => ctx.ui.toast(ev.titel + ': ' + belohnungName(b) + ' bekommen!'));
  });

  ZZ.bei('sieg', ctx => {
    const ev = ZZ.aktivesEvent(); if (!ev) return;
    const s = stand(ctx.P, ev), bonus = ctx.kampf.event ? 5 : 2;
    s.punkte += bonus;
    ctx.html.push('<p class="event-info">' + ev.waehrung.icon + ' +' + bonus + ' ' + ev.waehrung.name + ' <small>(' + s.punkte + ' gesammelt)</small></p>');
    belohnen(ctx.P, ev).forEach(b => {
      ctx.html.push('<div class="abz-neu event-beloh">' + belohnungBild(b, ctx.P, ctx.ui) + '<div><b>' + ev.titel + '-Belohnung!</b><span>' + belohnungName(b) + (b.typ === 'item' ? ' · jetzt im Laden anziehbar' : '') + '</span></div></div>');
    });
  });

  ZZ.bei('karte', ctx => {
    const ev = ZZ.aktivesEvent(), b = ctx.banner;
    b.hidden = !ev; b.innerHTML = '';
    if (!ev) return;
    belohnen(ctx.P, ev).forEach(x => ctx.ui.toast(ev.titel + ': ' + belohnungName(x) + ' bekommen!'));
    const s = stand(ctx.P, ev), nb = naechste(ev, s);
    const vorher = nb ? (ev.belohnungen[ev.belohnungen.indexOf(nb) - 1] || { ab: 0 }).ab : 0;
    const anteil = nb ? Math.min(1, (s.punkte - vorher) / (nb.ab - vorher)) : 1;
    b.style.setProperty('--ev', ev.farbe);
    b.innerHTML = '<div class="ev-bild">' + ZZ.kunst.monster(ev.monster[Object.keys(ev.monster)[0]], 'monster ev-monster') + '</div>' +
      '<div class="ev-text"><span class="ev-eyebrow">Event bis ' + datumText(ev.bis) + '</span><h3>' + ev.titel + '</h3><p>' + ev.text + '</p>' +
      '<div class="quest-balken"><span style="width:' + Math.round(anteil * 100) + '%"></span><em>' + ev.waehrung.icon + ' ' + s.punkte + (nb ? ' / ' + nb.ab : '') + '</em></div>' +
      '<small>' + (nb ? 'Nächste Belohnung: <b>' + belohnungName(nb) + '</b>' : 'Alle Belohnungen gesammelt!') + '</small></div>' +
      (nb ? '<div class="ev-beloh">' + belohnungBild(nb, ctx.P, ctx.ui) + '</div>' : '');
    if (ev.wetter) ZZ.wetter(b, ev.wetter, 10);
    b.onclick = () => {
      const k = ctx.ui.overlay('<h2>' + ev.titel + '</h2><p>' + ev.text + '</p><p class="event-info">' + ev.waehrung.icon + ' ' + s.punkte + ' ' + ev.waehrung.name + ' gesammelt</p><div class="ev-liste">' +
        ev.belohnungen.map((x, i) => '<div class="ev-stufe' + (s.belohnt.indexOf(i) >= 0 ? ' erreicht' : '') + '">' + belohnungBild(x, ctx.P, ctx.ui) + '<b>' + belohnungName(x) + '</b><span>' + (s.belohnt.indexOf(i) >= 0 ? 'Geschafft' : 'ab ' + x.ab + ' ' + ev.waehrung.name) + '</span></div>').join('') +
        '</div><p class="tier-info">Jede richtige Antwort bringt 1 ' + ev.waehrung.einzahl + ', ' + ev.titel + '-Monster bringen doppelt so viel.</p><div class="reihe"><button class="knopf" id="ok">Los!</button></div>', 'breit');
      k.querySelector('#ok').onclick = ctx.ui.schliesse;
    };
  });
})();
