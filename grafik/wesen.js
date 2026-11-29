/* =====================================================================
   ZAHLENZAUBER – Zeichnungen der Zauberwesen
   Ein Baukasten: Körper, Kopf und Augen sind bei allen gleich aufgebaut,
   Ohren, Schwanz und Extras kommen aus daten/wesen.js (teile je Form).
   ZZ.wesenBild(id, form, klasse, { schatten }) gibt ein SVG zurück.
   ===================================================================== */
(function () {
  'use strict';
  const dk = (c, f) => ZZ.kunst.dunkler(c, f), hl = (c, t) => ZZ.kunst.heller(c, t);
  let uid = 0;
  const GROESSE = [0.66, 0.84, 1];        // Form 1 klein und knuffig, Form 3 groß
  const KOPF = [1.25, 1.1, 1];            // kleine Formen haben relativ große Köpfe

  const linie = id => ZZ.welt.WESEN.find(w => w.id === id);
  const stern = (x, y, r, c, z) => {
    const n = z || 5;
    return '<polygon points="' + Array.from({ length: n * 2 }, (_, i) => { const w = (i * 180 / n - 90) * Math.PI / 180, rr = i % 2 ? r * .45 : r; return (x + rr * Math.cos(w)).toFixed(1) + ',' + (y + rr * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="' + c + '"/>';
  };

  /* ---------- hinter dem Körper ---------- */
  function schwanz(art, c) {
    const k = c.k;
    switch (art) {
      case 'flamme': return '<g class="w-flackern"><path d="M-22 -26 Q-44 -30 -48 -52 Q-40 -46 -38 -56 Q-30 -48 -32 -62 Q-18 -48 -20 -34Z" fill="' + c.a + '" stroke="' + dk(c.a, .7) + '" stroke-width="1.4"/><path d="M-24 -30 Q-36 -34 -38 -46 Q-30 -42 -28 -50 Q-22 -42 -24 -34Z" fill="#fff6c2"/></g>';
      case 'buschig': return '<path d="M-20 -24 Q-50 -20 -52 -48 Q-50 -66 -36 -62 Q-40 -46 -24 -38Z" fill="url(#' + c.g + ')" stroke="' + k + '" stroke-width="1.5"/><path d="M-48 -52 Q-46 -64 -36 -62 Q-40 -54 -44 -50Z" fill="' + c.b + '"/>';
      case 'fisch': return '<path d="M-22 -18 Q-40 -16 -46 -28 L-58 -40 Q-54 -26 -60 -14 L-46 -20 Q-38 -10 -22 -12Z" fill="' + c.a + '" stroke="' + dk(c.a, .7) + '" stroke-width="1.4" opacity=".95"/>';
      case 'blatt': return '<path d="M-20 -22 Q-30 -26 -36 -34" stroke="' + dk(c.f, .6) + '" stroke-width="2.5" fill="none"/><path d="M-34 -32 Q-56 -36 -54 -58 Q-34 -54 -34 -32Z" fill="#6cc94f" stroke="#3a8a2e" stroke-width="1.4"/><path d="M-36 -34 L-50 -52" stroke="#3a8a2e" stroke-width="1"/>';
      case 'stachel': return '<path d="M-22 -20 Q-36 -18 -46 -24 L-56 -22 L-46 -30 Q-36 -32 -22 -30Z" fill="url(#' + c.g + ')" stroke="' + k + '" stroke-width="1.4"/><path d="M-56 -22 L-64 -26 L-56 -28Z" fill="' + c.a + '"/>';
      case 'feder': return [-150, -165, -180].map((w, i) => '<path transform="translate(-20 -26) rotate(' + w + ')" d="M0 0 Q14 -5 30 0 Q14 5 0 0Z" fill="' + (i === 1 ? c.a : hl(c.a, .35)) + '" stroke="' + dk(c.a, .7) + '" stroke-width="1"/>').join('');
      default: return '';
    }
  }
  function hinten(extras, c) {
    let s = '';
    if (extras.indexOf('fluegel') >= 0) {
      const fl = '<path d="M0 0 Q26 -30 48 -18 Q40 -6 30 -4 Q38 4 24 8 Q14 6 0 0Z" fill="' + hl(c.a, .55) + '" stroke="' + dk(c.a, .7) + '" stroke-width="1.4" opacity=".92"/>';
      s += '<g class="w-flattern" style="transform-origin:16px -50px"><g transform="translate(16 -50)">' + fl + '</g></g>';
      s += '<g class="w-flattern links" style="transform-origin:-16px -50px"><g transform="translate(-16 -50) scale(-1 1)">' + fl + '</g></g>';
    }
    if (extras.indexOf('maehne') >= 0) {
      for (let i = 0; i < 12; i++) { const w = i * 30 * Math.PI / 180; s += '<circle cx="' + (Math.cos(w) * 27).toFixed(1) + '" cy="' + (-70 + Math.sin(w) * 27).toFixed(1) + '" r="10" fill="' + c.a + '" stroke="' + dk(c.a, .75) + '" stroke-width="1"/>'; }
    }
    if (extras.indexOf('panzer') >= 0) s += '<path d="M-38 -22 Q-42 -74 0 -76 Q42 -74 38 -22Z" fill="' + dk(c.f, .7) + '" stroke="' + dk(c.f, .45) + '" stroke-width="1.6"/>' +
      [[-30, -46], [-24, -62], [30, -46], [24, -62], [-33, -30], [33, -30]].map(([x, y]) => '<polygon points="' + [0, 1, 2, 3, 4, 5].map(i => { const w = (i * 60 + 30) * Math.PI / 180; return (x + 6 * Math.cos(w)).toFixed(1) + ',' + (y + 6 * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="' + c.a + '" opacity=".85"/>').join('');
    if (extras.indexOf('schnecke') >= 0) s += '<g transform="translate(-26 -40)"><circle r="23" fill="' + c.a + '" stroke="' + dk(c.a, .6) + '" stroke-width="2"/><path d="M0 0 m-2 0 a3 3 0 1 1 5 2 a8 8 0 1 1 -12 -6 a14 14 0 1 1 20 12" stroke="' + dk(c.a, .55) + '" stroke-width="2.4" fill="none"/></g>';
    if (extras.indexOf('stacheln') >= 0) [-160, -135, -110, -70, -45, -20].forEach(gr => { const w = gr * Math.PI / 180, x = (Math.cos(w) * 30).toFixed(1), y = (-32 + Math.sin(w) * 29).toFixed(1); s += '<path transform="translate(' + x + ' ' + y + ') rotate(' + (gr + 90) + ')" d="M-7 4 L0 -16 L7 4Z" fill="' + dk(c.f, .78) + '" stroke="' + dk(c.f, .5) + '" stroke-width="1.2"/>'; });
    if (extras.indexOf('wolke') >= 0) [[-26, -30], [-20, -50], [0, -58], [20, -50], [26, -30], [14, -14], [-14, -14]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="14" fill="' + c.f + '" stroke="' + dk(c.f, .82) + '" stroke-width="1.4"/>'; });
    return s;
  }

  /* ---------- Kopfschmuck ---------- */
  function ohren(art, c) {
    const k = c.k;
    switch (art) {
      case 'spitz': return [-1, 1].map(s => '<path d="M' + (s * 8) + ' -86 L' + (s * 20) + ' -106 L' + (s * 24) + ' -80Z" fill="url(#' + c.g + ')" stroke="' + k + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M' + (s * 12) + ' -86 L' + (s * 19) + ' -99 L' + (s * 21) + ' -84Z" fill="' + c.b + '"/>').join('');
      case 'lang': return [-1, 1].map(s => '<ellipse cx="' + (s * 11) + '" cy="-104" rx="7" ry="20" fill="url(#' + c.g + ')" stroke="' + k + '" stroke-width="1.5" transform="rotate(' + (s * 12) + ' ' + (s * 11) + ' -88)"/><ellipse cx="' + (s * 11) + '" cy="-104" rx="3.5" ry="14" fill="' + c.b + '" transform="rotate(' + (s * 12) + ' ' + (s * 11) + ' -88)"/>').join('');
      case 'rund': return [-1, 1].map(s => '<circle cx="' + (s * 17) + '" cy="-88" r="8" fill="url(#' + c.g + ')" stroke="' + k + '" stroke-width="1.5"/><circle cx="' + (s * 17) + '" cy="-88" r="4" fill="' + c.b + '"/>').join('');
      case 'fuehler': return [-1, 1].map(s => '<path d="M' + (s * 7) + ' -88 Q' + (s * 12) + ' -102 ' + (s * 18) + ' -106" stroke="' + k + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="' + (s * 18) + '" cy="-107" r="4" fill="' + c.a + '" stroke="' + k + '" stroke-width="1.2"/>').join('');
      case 'hoerner': return [-1, 1].map(s => '<path d="M' + (s * 10) + ' -86 Q' + (s * 26) + ' -96 ' + (s * 22) + ' -110 Q' + (s * 18) + ' -98 ' + (s * 4) + ' -90Z" fill="' + hl(c.a, .2) + '" stroke="' + dk(c.a, .6) + '" stroke-width="1.5"/>').join('');
      case 'flossen': return [-1, 1].map(s => '<path d="M' + (s * 20) + ' -78 Q' + (s * 36) + ' -92 ' + (s * 34) + ' -70 Q' + (s * 30) + ' -64 ' + (s * 22) + ' -66Z" fill="' + c.a + '" stroke="' + dk(c.a, .7) + '" stroke-width="1.3" opacity=".9"/>').join('');
      case 'blatt': return '<path d="M0 -88 Q-2 -96 0 -100" stroke="#3a8a2e" stroke-width="2" fill="none"/><path d="M0 -100 Q-16 -104 -18 -116 Q-4 -114 0 -100Z" fill="#6cc94f" stroke="#3a8a2e" stroke-width="1.2"/><path d="M0 -100 Q14 -106 18 -114 Q4 -116 0 -100Z" fill="#8fdc6a" stroke="#3a8a2e" stroke-width="1.2"/><circle cx="0" cy="-101" r="4" fill="' + c.a + '"/>';
      case 'federn': return [-22, 0, 22].map((w, i) => '<path transform="translate(0 -88) rotate(' + w + ')" d="M0 0 Q-5 -12 0 -22 Q5 -12 0 0Z" fill="' + (i === 1 ? c.a : hl(c.a, .35)) + '" stroke="' + dk(c.a, .7) + '" stroke-width="1"/>').join('');
      default: return '';
    }
  }
  function kopfExtras(extras, c) {
    let s = '';
    if (extras.indexOf('muschel') >= 0) s += '<path d="M-16 -88 Q0 -108 16 -88 Z" fill="' + c.a + '" stroke="' + dk(c.a, .65) + '" stroke-width="1.5"/>' + [-8, -3, 3, 8].map(x => '<path d="M0 -89 L' + x * 1.6 + ' -101" stroke="' + dk(c.a, .65) + '" stroke-width="1"/>').join('') + '<circle cx="0" cy="-90" r="3" fill="#fff"/>';
    if (extras.indexOf('krone') >= 0) s += '<path d="M-13 -92 L-13 -104 L-7 -98 L0 -108 L7 -98 L13 -104 L13 -92Z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.4" stroke-linejoin="round"/><circle cx="0" cy="-97" r="2.4" fill="#ff5d73"/>';
    if (extras.indexOf('kristalle') >= 0) [[-12, -92, -15], [0, -96, 0], [12, -92, 15]].forEach(([x, y, w]) => { s += '<path transform="translate(' + x + ' ' + y + ') rotate(' + w + ')" d="M0 -14 L5 -4 L3 4 L-3 4 L-5 -4Z" fill="' + c.a + '" stroke="' + dk(c.a, .6) + '" stroke-width="1.2" opacity=".95"/>'; });
    return s;
  }

  function auge(x, y, r) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 1.15) + '" fill="#2b2350"/>' +
      '<circle cx="' + (x + r * .3) + '" cy="' + (y - r * .4) + '" r="' + (r * .38) + '" fill="#fff"/><circle cx="' + (x - r * .3) + '" cy="' + (y + r * .45) + '" r="' + (r * .16) + '" fill="#fff" opacity=".85"/>';
  }

  /* ---------- Gesamtbild ---------- */
  function bild(id, form, klasse, opt) {
    const L = linie(id); if (!L) return '';
    const f = Math.max(0, Math.min(2, form || 0)), o = opt || {};
    const fb = L.farben[f], tl = L.teile[f], ex = tl.extras;
    const g = 'wg' + (++uid), au = 'wa' + uid;
    const c = { f: fb.f, b: fb.b, a: fb.a, k: dk(fb.f, .55), g: g };
    const sc = GROESSE[f], kf = KOPF[f];
    let s = '<svg class="' + (klasse || 'wesen') + (o.schatten ? ' schatten' : '') + ' wf' + f + '" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (o.schatten ? 'Unbekanntes Zauberwesen' : L.namen[f]) + '">';
    s += '<defs><radialGradient id="' + g + '" cx="35%" cy="28%" r="85%"><stop offset="0" stop-color="' + hl(c.f, .45) + '"/><stop offset=".55" stop-color="' + c.f + '"/><stop offset="1" stop-color="' + dk(c.f, .75) + '"/></radialGradient>' +
      '<radialGradient id="' + au + '"><stop offset=".25" stop-color="' + c.a + '" stop-opacity=".5"/><stop offset="1" stop-color="' + c.a + '" stop-opacity="0"/></radialGradient></defs>';
    if (f === 2 && !o.schatten) s += '<circle class="w-aura" cx="70" cy="76" r="62" fill="url(#' + au + ')"/>';
    s += '<ellipse cx="70" cy="131" rx="' + (36 * sc) + '" ry="5" fill="#140c3a" opacity=".2"/>';
    s += '<g class="w-koerper" transform="translate(70 130) scale(' + sc + ')"><g class="w-wippen">';
    s += hinten(ex, c) + schwanz(tl.schwanz, c);
    // Füße
    s += [-1, 1].map(v => '<ellipse cx="' + (v * 14) + '" cy="-5" rx="10" ry="6.5" fill="' + dk(c.f, .82) + '" stroke="' + c.k + '" stroke-width="1.4"/>').join('');
    // Körper
    if (ex.indexOf('wolke') < 0) s += '<ellipse cx="0" cy="-32" rx="28" ry="27" fill="url(#' + g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
    s += '<ellipse cx="0" cy="-27" rx="17" ry="17" fill="' + c.b + '" opacity=".95"/>';
    if (ex.indexOf('streifen') >= 0) [-40, -30, -20].forEach(y => { s += '<path d="M-24 ' + y + ' Q0 ' + (y + 6) + ' 24 ' + y + '" stroke="' + c.a + '" stroke-width="4.5" fill="none" opacity=".85"/>'; });
    if (ex.indexOf('flecken') >= 0) [[-18, -44, 4], [19, -38, 3.4], [-21, -26, 3]].forEach(([x, y, r]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c.a + '" opacity=".8"/>'; });
    // Ärmchen
    s += [-1, 1].map(v => '<ellipse cx="' + (v * 25) + '" cy="-36" rx="6.5" ry="9" fill="url(#' + g + ')" stroke="' + c.k + '" stroke-width="1.3" transform="rotate(' + (v * -25) + ' ' + (v * 25) + ' -36)"/>').join('');
    // Kopf
    let k = ohren(tl.ohren, c);
    k += '<circle cx="0" cy="-70" r="24" fill="url(#' + g + ')" stroke="' + c.k + '" stroke-width="1.6"/>';
    k += '<ellipse cx="0" cy="-62" rx="13" ry="9" fill="' + c.b + '" opacity=".9"/>';
    k += kopfExtras(ex, c);
    k += auge(-9, -73, 4.6) + auge(9, -73, 4.6);
    k += '<ellipse cx="-15" cy="-63" rx="4" ry="2.5" fill="#ff7d93" opacity=".45"/><ellipse cx="15" cy="-63" rx="4" ry="2.5" fill="#ff7d93" opacity=".45"/>';
    k += '<path d="M-5 -63 Q0 -58 5 -63" stroke="' + c.k + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    s += '<g transform="translate(0 -56) scale(' + kf + ') translate(0 56)">' + k + '</g>';
    s += '</g></g>';
    if (ex.indexOf('funken') >= 0 && !o.schatten) s += [[22, 34], [118, 30], [124, 92], [16, 96]].map(([x, y], i) => '<g class="w-funkeln" style="animation-delay:' + (-i * .4) + 's">' + stern(x, y, 5, i % 2 ? '#fff' : c.a, 4) + '</g>').join('');
    s += '</svg>';
    return s;
  }

  ZZ.wesenBild = bild;
})();
