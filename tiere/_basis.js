/* =====================================================================
   ZAHLENZAUBER – Tierbegleiter mit 7 Entwicklungsstufen
   Neue Tierart: Datei in tiere/ anlegen (Kopie von dino.js) und in index.html eintragen.
   ===================================================================== */
ZZ.tiere = (function () {
  'use strict';
  const dk = (c, f) => ZZ.kunst.dunkler(c, f), hl = (c, t) => ZZ.kunst.heller(c, t);
  let uid = 0; const nid = p => 't' + p + (++uid);

  /* Wachstumspunkte, ab denen eine Stufe erreicht ist */
  const STUFEN_XP = ZZ.balance.tiere.stufenXp;   // in balance.js einstellbar
  const STUFEN = ['Ei', 'Baby', 'Jung', 'Teen', 'Erwachsen', 'Super', 'Magisch'];
  const GROESSE = [.95, .56, .68, .8, .92, 1, 1];
  const KOPF = [1, 1.38, 1.22, 1.1, 1, 1, 1];

  const ARTEN = {};     // wird von tiere/*.js über ZZ.tierArt() gefüllt
  const ZEICHNE = {};

  function stufe(xp) { let s = 0; STUFEN_XP.forEach((g, i) => { if (xp >= g) s = i; }); return s; }
  function farben(art, st) {
    const A = ARTEN[art];
    if (st === 6 && A.magisch) return A.magisch;
    if (st === 5) return A.super || Object.assign({}, A.farben, { a: '#ffc93c' });
    return A.farben;
  }

  /* ---------- Bausteine ---------- */
  const rad = (id, c) => '<radialGradient id="' + id + '" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="' + hl(c, .4) + '"/><stop offset=".55" stop-color="' + c + '"/><stop offset="1" stop-color="' + dk(c, .72) + '"/></radialGradient>';
  function auge(x, y, r, magisch) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle cx="' + (x + r * .15) + '" cy="' + (y + r * .1) + '" r="' + (r * .68) + '" fill="' + (magisch ? '#3b2a8a' : '#2b2350') + '"/>' +
      (magisch ? '<path d="M' + (x + r * .3) + ' ' + (y - r * .55) + ' l' + (r * .12) + ' ' + (r * .3) + ' l' + (r * .3) + ' ' + (r * .1) + ' l-' + (r * .3) + ' ' + (r * .1) + ' l-' + (r * .12) + ' ' + (r * .3) + ' l-' + (r * .12) + ' -' + (r * .3) + ' l-' + (r * .3) + ' -' + (r * .1) + ' l' + (r * .3) + ' -' + (r * .1) + 'Z" fill="#fff"/>'
        : '<circle cx="' + (x + r * .38) + '" cy="' + (y - r * .3) + '" r="' + (r * .28) + '" fill="#fff"/>') +
      '<circle cx="' + (x - r * .2) + '" cy="' + (y + r * .35) + '" r="' + (r * .12) + '" fill="#fff" opacity=".8"/>';
  }
  const wange = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="4.5" ry="2.8" fill="#ff7d93" opacity=".4"/>';
  const kopf = (hx, hy, k, inner) => '<g transform="translate(' + hx + ' ' + hy + ') scale(' + k + ') translate(' + (-hx) + ' ' + (-hy) + ')">' + inner + '</g>';
  const stern = (x, y, r, c) => '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const w = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * .45 : r; return (x + rr * Math.cos(w)).toFixed(1) + ',' + (y + rr * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="' + c + '"/>';
  const schale = (x, y) => '<path d="M' + (x - 13) + ' ' + y + ' Q' + (x - 13) + ' ' + (y - 13) + ' ' + x + ' ' + (y - 14) + ' Q' + (x + 13) + ' ' + (y - 13) + ' ' + (x + 13) + ' ' + y + ' L' + (x + 9) + ' ' + (y - 4) + ' L' + (x + 5) + ' ' + y + ' L' + (x + 1) + ' ' + (y - 4) + ' L' + (x - 3) + ' ' + y + ' L' + (x - 7) + ' ' + (y - 4) + 'Z" fill="#fffbef" stroke="#e8dcc0" stroke-width="1.2"/>';

  /* ---------- Ei ---------- */
  const EI = 'M0 -74 C24 -74 36 -40 36 -26 C36 -8 20 0 0 0 C-20 0 -36 -8 -36 -26 C-36 -40 -24 -74 0 -74Z';
  function ei(art, riss) {
    const A = ARTEN[art], c = hl(A.farben.f, .55), m = A.farben.a, g = nid('e'), cl = nid('c');
    let s = '<defs>' + rad(g, c) + '<clipPath id="' + cl + '"><path d="' + EI + '"/></clipPath></defs>';
    s += '<path d="' + EI + '" fill="url(#' + g + ')" stroke="' + dk(c, .7) + '" stroke-width="1.6"/>';
    let p = '';
    const typ = A.ei;
    if (typ === 'punkte') [[-14, -50, 6], [10, -58, 4], [16, -30, 7], [-18, -22, 5], [2, -14, 4], [-4, -38, 3]].forEach(([x, y, r]) => { p += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + m + '" opacity=".75"/>'; });
    if (typ === 'streifen') [-56, -36, -16].forEach(y => { p += '<path d="M-40 ' + y + ' Q0 ' + (y + 8) + ' 40 ' + y + '" stroke="' + m + '" stroke-width="5" fill="none" opacity=".55"/>'; });
    if (typ === 'netz') { for (let i = -3; i <= 3; i++) p += '<line x1="0" y1="-40" x2="' + i * 18 + '" y2="' + (i % 2 ? -80 : 6) + '" stroke="#fff" stroke-width="1.2" opacity=".7"/>'; [12, 22, 32].forEach(r => { p += '<circle cx="0" cy="-40" r="' + r + '" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>'; }); }
    if (typ === 'zacken') [-52, -30].forEach(y => { p += '<path d="M-40 ' + y + ' l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" stroke="' + m + '" stroke-width="4" fill="none" stroke-linejoin="round" opacity=".7"/>'; });
    if (typ === 'pfoten') [[-10, -50], [12, -28]].forEach(([x, y]) => { p += '<ellipse cx="' + x + '" cy="' + y + '" rx="6" ry="5" fill="' + m + '" opacity=".6"/>' + [-6, -2, 2, 6].map(d => '<circle cx="' + (x + d) + '" cy="' + (y - 8 + Math.abs(d) * .4) + '" r="2" fill="' + m + '" opacity=".6"/>').join(''); });
    if (typ === 'flecken') [[-12, -48, 10, 7], [14, -26, 9, 6], [-16, -18, 6, 4]].forEach(([x, y, rx, ry]) => { p += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + m + '" opacity=".55"/>'; });
    if (typ === 'wellen') [-54, -38, -22].forEach(y => { p += '<path d="M-40 ' + y + ' q10 -6 20 0 t20 0 t20 0 t20 0" stroke="' + m + '" stroke-width="3.5" fill="none" opacity=".6"/>'; });
    if (typ === 'federn') [[-12, -52], [10, -44], [-6, -26], [16, -22]].forEach(([x, y]) => { p += '<path d="M' + (x - 6) + ' ' + y + ' L' + x + ' ' + (y + 6) + ' L' + (x + 6) + ' ' + y + '" stroke="' + m + '" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>'; });
    s += '<g clip-path="url(#' + cl + ')">' + p + '</g>';
    s += '<ellipse cx="-12" cy="-52" rx="7" ry="12" fill="#fff" opacity=".45" transform="rotate(20 -12 -52)"/>';
    if (riss > 0.3) s += '<path d="M-20 -40 l7 6 l6 -8 l7 7 l6 -6' + (riss > 0.65 ? ' l7 7 l6 -5' : '') + '" stroke="#5a4630" stroke-width="2" fill="none" stroke-linejoin="round"/>';
    return s;
  }

  /* ---------- Im Mutterleib: schlafendes Baby in einer rosa Bauch-Blase ---------- */
  function bauch(art, anteil) {
    const A = ARTEN[art], f = A.farben.f, a = A.farben.a, b = A.farben.b, k = dk(f, .6);
    const g = nid('bb'), gk = nid('bk');
    let s = '<defs><radialGradient id="' + g + '" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff2f7"/><stop offset=".6" stop-color="#ffd0e0"/><stop offset="1" stop-color="#ff9fbf"/></radialGradient>' + rad(gk, f) + '</defs>';
    s += '<circle cx="0" cy="-38" r="42" fill="#ff9fbf" opacity=".22"/>';
    s += '<circle cx="0" cy="-38" r="36" fill="url(#' + g + ')" stroke="#ff8fb4" stroke-width="2"/>';
    // Baby, zusammengerollt und schlafend
    let baby = '';
    if (art === 'katze') baby += '<path d="M-20 -26 Q-30 -40 -18 -48 Q-12 -50 -10 -44" stroke="' + k + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-20 -26 Q-30 -40 -18 -48 Q-12 -50 -10 -44" stroke="' + f + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    if (art === 'pferd') baby += '<path d="M-22 -30 Q-32 -26 -28 -16 Q-24 -24 -18 -26Z" fill="' + a + '"/>';
    if (art === 'hund') baby += '<path d="M-22 -28 Q-30 -34 -28 -42" stroke="' + k + '" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-22 -28 Q-30 -34 -28 -42" stroke="' + f + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    baby += '<ellipse cx="-14" cy="-19" rx="6" ry="4" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.2"/><ellipse cx="2" cy="-18" rx="6" ry="4" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.2"/>';
    baby += '<ellipse cx="-6" cy="-29" rx="19" ry="13" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.5"/>';
    baby += '<ellipse cx="-4" cy="-26" rx="10" ry="7" fill="' + b + '" opacity=".9"/>';
    // Kopf je nach Tier
    if (art === 'katze') baby += '<path d="M2 -52 L4 -64 L11 -55Z M14 -55 L21 -63 L22 -51Z" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.3" stroke-linejoin="round"/><path d="M4.5 -55 L5 -60.5 L9 -56Z M16 -55 L20 -59.5 L20.5 -53Z" fill="#ffb3c6"/>';
    if (art === 'pferd') baby += '<path d="M6 -55 L5 -66 L12 -57Z" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.3" stroke-linejoin="round"/><path d="M2 -56 Q-4 -50 -2 -40 Q2 -48 8 -54Z" fill="' + a + '"/>';
    baby += '<circle cx="12" cy="-44" r="13" fill="url(#' + gk + ')" stroke="' + k + '" stroke-width="1.5"/>';
    if (art === 'pferd') baby += '<ellipse cx="22" cy="-40" rx="7" ry="5.5" fill="' + b + '" stroke="' + k + '" stroke-width="1.2"/><circle cx="25" cy="-41" r=".9" fill="' + k + '"/>';
    if (art === 'hund') baby += '<ellipse cx="2" cy="-44" rx="5" ry="9" fill="' + a + '" transform="rotate(20 2 -44)"/><ellipse cx="17" cy="-39" rx="5" ry="3.6" fill="' + b + '"/><ellipse cx="18" cy="-41" rx="2" ry="1.5" fill="#2b2350"/>';
    if (art === 'katze') baby += '<path d="M15.5 -40.5 L18.5 -40.5 L17 -38.6Z" fill="#ff7d93"/><path d="M20 -40 L27 -41 M20 -38.5 L27 -37.5" stroke="' + k + '" stroke-width=".8" opacity=".6"/>';
    // geschlossene Augen, Bäckchen, Lächeln
    baby += '<path d="M6 -46 Q8.5 -43.5 11 -46" stroke="#2b2350" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    if (art !== 'pferd') baby += '<path d="M13 -46 Q15.5 -43.5 18 -46" stroke="#2b2350" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    baby += '<ellipse cx="8" cy="-39" rx="3" ry="2" fill="#ff7d93" opacity=".5"/>';
    s += '<g class="' + (anteil > .6 ? 'zappeln' : 'schlafen') + '">' + baby + '</g>';
    // Glanz, Herzchen, Zzz
    s += '<ellipse cx="-16" cy="-60" rx="9" ry="5" fill="#fff" opacity=".7" transform="rotate(-30 -16 -60)"/>';
    s += '<path class="herzschlag" d="M24 -60 L18 -66 Q15 -70 18 -73 Q21 -75 24 -71 Q27 -75 30 -73 Q33 -70 30 -66Z" fill="#ff5c7a" stroke="#d93a5c" stroke-width="1"/>';
    s += '<text class="zzz" x="-28" y="-66" font-family="Fredoka, sans-serif" font-weight="700" font-size="9" fill="#b38bff">z</text><text class="zzz z2" x="-34" y="-74" font-family="Fredoka, sans-serif" font-weight="700" font-size="7" fill="#b38bff">z</text>';
    return s;
  }


  /* ---------- Gesamtbild ---------- */
  function bild(art, xp, klasse, stufeFest) {
    const st = stufeFest !== undefined ? stufeFest : stufe(xp);
    const fb = farben(art, st);
    const g = nid('g'), rb = nid('rb'), au = nid('au');
    const sc = GROESSE[st];
    let defs = rad(g, fb.f) + '<linearGradient id="' + rb + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fc7"/><stop offset=".33" stop-color="#ffe17a"/><stop offset=".66" stop-color="#7fe3ff"/><stop offset="1" stop-color="#b38bff"/></linearGradient>' +
      '<radialGradient id="' + au + '"><stop offset=".3" stop-color="' + (st === 6 ? fb.a : '#ffc93c') + '" stop-opacity=".55"/><stop offset="1" stop-color="' + (st === 6 ? fb.a : '#ffc93c') + '" stop-opacity="0"/></radialGradient>';
    let s = '<svg class="' + (klasse || 'tier') + ' st' + st + '" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + ARTEN[art].namen[st] + '"><defs>' + defs + '</defs>';
    if (st >= 5) s += '<circle class="aura" cx="70" cy="78" r="62" fill="url(#' + au + ')"/>';
    s += '<ellipse cx="70" cy="131" rx="' + (40 * sc) + '" ry="5" fill="#140c3a" opacity=".22"/>';
    s += '<g class="koerper" transform="translate(70 130) scale(' + sc + ')">';
    if (st === 0) {
      const A = STUFEN_XP, riss = Math.min(1, (xp || 0) / A[1]);
      s += ARTEN[art].geburt ? bauch(art, riss) : '<g class="ei-wackeln">' + ei(art, riss) + '</g>';
    } else {
      const c = { f: fb.f, b: fb.b, a: fb.a, k: dk(fb.f, .58), g: g, rb: rb };
      s += ZEICHNE[art](c, st, KOPF[st]);
    }
    s += '</g>';
    if (st === 6) s += [[18, 30], [122, 24], [126, 96], [14, 100], [70, 12]].map(([x, y], i) => '<g class="glitzer" style="animation-delay:' + (-i * .35) + 's">' + stern(x, y, 5, '#fff') + '</g>').join('');
    s += '</svg>';
    return s;
  }

  function name(art, xp) { return ARTEN[art].namen[stufe(xp)]; }
  function fortschritt(xp) {
    const st = stufe(xp);
    if (st >= 6) return { st, rest: 0, anteil: 1 };
    const a = STUFEN_XP[st], b = STUFEN_XP[st + 1];
    return { st, rest: b - xp, anteil: (xp - a) / (b - a) };
  }

  /* Texte, die zwischen Ei und Mutterleib unterscheiden */
  const geburt = art => !!ARTEN[art].geburt;
  function stufenName(art, i) { return i === 0 ? (geburt(art) ? 'Im Mutterleib' : 'Ei') : STUFEN[i]; }
  const TEXT = {
    bisStart: art => geburt(art) ? 'bis zur Geburt' : 'bis zum Schlüpfen',
    geschafft: art => geburt(art) ? 'Geboren!' : 'Geschlüpft!',
    geschafftSatz: art => geburt(art) ? 'Dein Tierbaby ist geboren!' : 'Dein Ei ist geschlüpft!',
    start: art => geburt(art) ? 'Dein Tierbaby wächst im Bauch seiner Mama. Es begleitet dich ab jetzt in jeden Kampf. Mit ' + STUFEN_XP[1] + ' richtigen Antworten kommt es auf die Welt!'
      : 'Dein Ei begleitet dich ab jetzt in jeden Kampf. Mit ' + STUFEN_XP[1] + ' richtigen Antworten schlüpft es!'
  };

  /* Bausteine für die Zeichnungen in tiere/*.js */
  const h = { auge, wange, kopf, stern, schale, dk, hl };
  function registrieren(id, def) {
    const d = Object.assign({}, def); delete d.zeichne;
    ARTEN[id] = d; ZEICHNE[id] = def.zeichne;
  }

  return { ARTEN, STUFEN, STUFEN_XP, stufe, bild, name, fortschritt, geburt, stufenName, TEXT, h, registrieren };
})();
ZZ.tierArt = ZZ.tiere.registrieren;
