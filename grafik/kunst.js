/* =====================================================================
   ZAHLENZAUBER – Figuren und Szenen (SVG)
   Weiche Schattierung über Verläufe, farbige statt schwarze Konturen.
   ===================================================================== */
ZZ.kunst = (function () {
  'use strict';
  let uid = 0;
  const neueId = p => p + (++uid);
  /* Von Erweiterungen registrierte Zeichnungen: ZZ.kunst.extra.hut[id] = (robe, zauber) => svg */
  const extra = { hut: {}, muster: {}, brille: {} };

  function mische(hex, f) { // f < 1 dunkler, f > 1 heller
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (f <= 1) { r *= f; g *= f; b *= f; }
    else { const t = f - 1; r += (255 - r) * t; g += (255 - g) * t; b += (255 - b) * t; }
    return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
  }
  const dunkler = (hex, f) => mische(hex, f);
  const heller = (hex, t) => mische(hex, 1 + t);

  const radial = (id, farbe) => '<radialGradient id="' + id + '" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="' + heller(farbe, .45) + '"/><stop offset=".55" stop-color="' + farbe + '"/><stop offset="1" stop-color="' + dunkler(farbe, .68) + '"/></radialGradient>';
  const linear = (id, farbe) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + heller(farbe, .25) + '"/><stop offset="1" stop-color="' + dunkler(farbe, .7) + '"/></linearGradient>';

  /* ---------- Avatar ---------- */
  function avatar(a, klasse) {
    const haut = a.haut || '#f2c9a0', haar = a.haar || '#6b3e1f', robe = a.robe || '#4d8bff', zauber = a.zauber || '#ffd23f';
    const iR = neueId('r'), iH = neueId('h'), iK = neueId('k'), iG = neueId('g'), iB = neueId('b');
    const kHaut = dunkler(haut, .72), kHaar = dunkler(haar, .65), kRobe = dunkler(robe, .6);
    let s = '<svg class="' + (klasse || 'avatar') + '" viewBox="0 0 120 165" xmlns="http://www.w3.org/2000/svg"><defs>' +
      linear(iR, robe) + radial(iH, haut) + linear(iK, haar) +
      '<radialGradient id="' + iG + '"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="' + zauber + '"/><stop offset="1" stop-color="' + zauber + '" stop-opacity="0"/></radialGradient>' +
      '<filter id="' + iB + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>';
    const rang = a.rang || 0;
    if (rang >= 3) {
      const iA = neueId('au'), ac = rang >= 5 ? '#ffd23f' : zauber;
      s += '<defs><radialGradient id="' + iA + '"><stop offset=".45" stop-color="' + ac + '" stop-opacity=".55"/><stop offset="1" stop-color="' + ac + '" stop-opacity="0"/></radialGradient></defs>';
      s += '<circle class="aura" cx="60" cy="92" r="60" fill="url(#' + iA + ')"/>';
      if (rang >= 5) for (let i = 0; i < 12; i++) { const w = i * 30 * Math.PI / 180; s += '<line class="strahl" x1="' + (60 + 40 * Math.cos(w)) + '" y1="' + (92 + 40 * Math.sin(w)) + '" x2="' + (60 + 58 * Math.cos(w)) + '" y2="' + (92 + 58 * Math.sin(w)) + '" stroke="#ffd23f" stroke-width="3" stroke-linecap="round" opacity=".55"/>'; }
    }
    s += '<ellipse cx="60" cy="156" rx="34" ry="6" fill="#140c3a" opacity=".22"/>';
    // Haare hinten
    if (a.frisur === 'lang') s += '<path d="M33 62 Q28 102 42 108 L78 108 Q92 102 87 62Z" fill="url(#' + iK + ')" stroke="' + kHaar + '" stroke-width="2"/>';
    if (a.frisur === 'zoepfe') s += '<circle cx="31" cy="82" r="10" fill="url(#' + iK + ')" stroke="' + kHaar + '" stroke-width="2"/><circle cx="89" cy="82" r="10" fill="url(#' + iK + ')" stroke="' + kHaar + '" stroke-width="2"/>';
    // Umhang
    s += '<path d="M30 152 L41 92 Q60 82 79 92 L90 152 Q60 160 30 152Z" fill="url(#' + iR + ')" stroke="' + kRobe + '" stroke-width="2" stroke-linejoin="round"/>';
    s += muster(a.muster, robe);
    s += '<path d="M47 92 Q60 100 73 92 L70 152 Q60 154 50 152Z" fill="#fff" opacity=".12"/>';
    if (rang >= 1) s += '<path d="M31.5 146 Q60 154 88.5 146 L90 152 Q60 160 30 152Z" fill="#ffc93c"/><path d="M33 148 Q60 155 87 148" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>';
    if (rang >= 2) s += '<path d="M41 92 L50 104 L60 95 L70 104 L79 92 Q60 84 41 92Z" fill="' + heller(robe, .25) + '" stroke="' + kRobe + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="101" r="1.8" fill="#ffc93c"/><circle cx="70" cy="101" r="1.8" fill="#ffc93c"/>';
    s += '<path d="M60 96 L60 154" stroke="' + kRobe + '" stroke-width="2" opacity=".6"/>';
    s += '<circle cx="60" cy="108" r="4.5" fill="' + zauber + '"/><circle cx="58.6" cy="106.6" r="1.6" fill="#fff" opacity=".8"/>';
    // Zauberstab mit Leuchten
    s += '<circle class="stabglanz" cx="107" cy="84" r="15" fill="url(#' + iG + ')" opacity=".9"/>';
    s += '<line x1="91" y1="129" x2="106" y2="87" stroke="#6b3f1d" stroke-width="5" stroke-linecap="round"/><line x1="92" y1="126" x2="105" y2="89" stroke="#a46a3a" stroke-width="2" stroke-linecap="round"/>';
    if (rang >= 4) s += '<path class="stabspitze" d="M107 74 L113 84 L107 94 L101 84Z" fill="' + heller(zauber, .5) + '" stroke="' + zauber + '" stroke-width="1.5"/><path d="M107 76 L109.5 84 L107 86Z" fill="#fff" opacity=".8"/>';
    else s += '<circle class="stabspitze" cx="107" cy="84" r="5" fill="#fff"/>';
    s += '<ellipse cx="89" cy="129" rx="7" ry="6" fill="url(#' + iH + ')" stroke="' + kHaut + '" stroke-width="1.5"/>';
    // Kopf
    s += '<circle cx="60" cy="62" r="27" fill="url(#' + iH + ')" stroke="' + kHaut + '" stroke-width="1.8"/>';
    // Haare vorne
    if (a.frisur === 'locken') s += [36, 46, 56, 66, 76, 84].map((x, i) => '<circle cx="' + x + '" cy="' + (44 + (i % 2) * 3) + '" r="9.5" fill="url(#' + iK + ')" stroke="' + kHaar + '" stroke-width="1.5"/>').join('');
    else s += '<path d="M33 60 Q34 33 60 33 Q86 33 87 60 Q77 45 60 49 Q43 45 33 60Z" fill="url(#' + iK + ')" stroke="' + kHaar + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M44 40 Q54 35 66 37" stroke="#fff" stroke-width="2.5" opacity=".35" fill="none" stroke-linecap="round"/>';
    // Gesicht: große, glänzende Augen
    [50, 70].forEach(x => {
      s += '<ellipse cx="' + x + '" cy="64" rx="4.6" ry="5.4" fill="#2b2350"/><circle cx="' + (x + 1.6) + '" cy="61.8" r="1.8" fill="#fff"/><circle cx="' + (x - 1.4) + '" cy="66.4" r=".9" fill="#fff" opacity=".8"/>';
    });
    s += '<ellipse cx="43" cy="73" rx="5" ry="3.4" fill="#ff7d93" opacity=".4"/><ellipse cx="77" cy="73" rx="5" ry="3.4" fill="#ff7d93" opacity=".4"/>';
    s += '<path d="M53 74 Q60 80.5 67 74" fill="none" stroke="#2b2350" stroke-width="2.2" stroke-linecap="round"/>';
    s += brille(a.brille);
    s += hut(a.hut, robe, zauber);
    if (rang >= 4) {
      const iO = neueId('or');
      s += '<defs><radialGradient id="' + iO + '"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="' + zauber + '"/><stop offset="1" stop-color="' + zauber + '" stop-opacity="0"/></radialGradient></defs>';
      s += '<circle class="kugel k1" cx="16" cy="70" r="7" fill="url(#' + iO + ')"/><circle class="kugel k2" cx="20" cy="118" r="5" fill="url(#' + iO + ')"/>';
    }
    if (rang >= 5) s += [[14, 30], [100, 20], [108, 140], [10, 140]].map(([x, y]) => '<path class="glitzer" d="M' + x + ' ' + (y - 5) + ' L' + (x + 1.5) + ' ' + (y - 1.5) + ' L' + (x + 5) + ' ' + y + ' L' + (x + 1.5) + ' ' + (y + 1.5) + ' L' + x + ' ' + (y + 5) + ' L' + (x - 1.5) + ' ' + (y + 1.5) + ' L' + (x - 5) + ' ' + y + ' L' + (x - 1.5) + ' ' + (y - 1.5) + 'Z" fill="#fff"/>').join('');
    s += '</svg>';
    return s;
  }

  const UMHANG = 'M30 152 L41 92 Q60 82 79 92 L90 152 Q60 160 30 152Z';
  function muster(art, robe) {
    if (!art || art === 'keins') return '';
    const id = neueId('cl');
    let m = '';
    const stern = (x, y, r, c) => '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const w = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * .45 : r; return (x + rr * Math.cos(w)).toFixed(1) + ',' + (y + rr * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="' + c + '"/>';
    if (art === 'sterne') [[45, 112], [72, 120], [52, 138], [78, 142], [64, 104], [40, 132]].forEach(([x, y]) => { m += stern(x, y, 4, '#ffe17a'); });
    if (art === 'punkte') for (let y = 98; y < 156; y += 10) for (let x = 30 + ((y / 10) % 2) * 5; x < 92; x += 10) m += '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#fff" opacity=".55"/>';
    if (art === 'blitze') [[44, 104], [70, 118], [50, 134]].forEach(([x, y]) => { m += '<path d="M' + x + ' ' + y + ' l6 0 l-4 7 l5 0 l-9 11 l3 -8 l-5 0Z" fill="#fff06a"/>'; });
    if (extra.muster[art]) m += extra.muster[art](robe, stern);
    if (art === 'galaxie') { m += '<rect x="25" y="80" width="70" height="85" fill="#1b1150" opacity=".55"/>'; for (let i = 0; i < 26; i++) m += '<circle cx="' + (32 + (i * 37) % 56) + '" cy="' + (96 + (i * 23) % 58) + '" r="' + (i % 4 ? .9 : 1.8) + '" fill="#fff"/>'; m += stern(66, 112, 4, '#ffe17a') + stern(46, 140, 3, '#ff8fc7'); }
    return '<defs><clipPath id="' + id + '"><path d="' + UMHANG + '"/></clipPath></defs><g clip-path="url(#' + id + ')">' + m + '</g>';
  }

  function brille(art) {
    switch (art) {
      case 'rund': return '<g fill="rgba(255,255,255,.22)" stroke="#3b2f7a" stroke-width="2"><circle cx="50" cy="64" r="8"/><circle cx="70" cy="64" r="8"/></g><path d="M58 63 Q60 61 62 63" stroke="#3b2f7a" stroke-width="2" fill="none"/>';
      case 'sonne': return '<rect x="40" y="58" width="18" height="12" rx="5" fill="#2b2350"/><rect x="62" y="58" width="18" height="12" rx="5" fill="#2b2350"/><path d="M58 62 L62 62" stroke="#2b2350" stroke-width="2.5"/><path d="M43 61 L48 61" stroke="#fff" stroke-width="1.5" opacity=".5" stroke-linecap="round"/><path d="M65 61 L70 61" stroke="#fff" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>';
      case 'stern': { const st = (x) => '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const w = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? 4.5 : 10; return (x + rr * Math.cos(w)).toFixed(1) + ',' + (64 + rr * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="rgba(255,143,199,.55)" stroke="#e8579a" stroke-width="1.6" stroke-linejoin="round"/>'; return st(50) + st(70); }
      case 'herz': { const hz = (x) => '<path d="M' + x + ' 71 L' + (x - 8) + ' 63 Q' + (x - 10) + ' 57 ' + (x - 5) + ' 56 Q' + (x - 1) + ' 56 ' + x + ' 60 Q' + (x + 1) + ' 56 ' + (x + 5) + ' 56 Q' + (x + 10) + ' 57 ' + (x + 8) + ' 63Z" fill="rgba(255,92,122,.6)" stroke="#d93a5c" stroke-width="1.6"/>'; return hz(50) + hz(70); }
      default: return extra.brille[art] ? extra.brille[art]() : '';
    }
  }

  function hut(art, robe, zauber) {
    const id = neueId('hut'), dk = dunkler(robe, .72);
    const g = (c) => '<defs>' + linear(id, c) + '</defs>';
    switch (art) {
      case 'zauberhut': return g(dk) + '<path d="M29 44 Q60 51 91 44 L66 3 Q61 -3 57 5Z" fill="url(#' + id + ')" stroke="' + dunkler(dk, .7) + '" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="60" cy="44.5" rx="34" ry="7" fill="url(#' + id + ')" stroke="' + dunkler(dk, .7) + '" stroke-width="1.8"/><path d="M33 43 Q60 49 87 43" stroke="' + zauber + '" stroke-width="3" fill="none"/><polygon points="61,15 64,22.5 71.5,22.5 65.5,27 67.5,34.5 61,30 54.5,34.5 56.5,27 50.5,22.5 58,22.5" fill="' + zauber + '"/>';
      case 'krone': return g('#ffc93c') + '<path d="M38 43 L35 19 L48 31 L60 12 L72 31 L85 19 L82 43Z" fill="url(#' + id + ')" stroke="#c98a00" stroke-width="1.8" stroke-linejoin="round"/><circle cx="60" cy="35" r="4.2" fill="#ff5c7a"/><circle cx="46" cy="38" r="3" fill="#5b8cff"/><circle cx="74" cy="38" r="3" fill="#34c77b"/><path d="M40 40 L80 40" stroke="#fff" stroke-width="1.5" opacity=".4"/>';
      case 'pirat': return g('#3a3550') + '<path d="M25 45 Q60 2 95 45 Q60 36 25 45Z" fill="url(#' + id + ')" stroke="#1d1930" stroke-width="1.8"/><circle cx="60" cy="29" r="5" fill="#fff"/><path d="M55 36 L65 36" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M28 43 Q60 34 92 43" stroke="#ffc93c" stroke-width="2" fill="none"/>';
      case 'blumen': return [34, 46, 60, 74, 86].map((x, i) => { const y = 42 - (i === 2 ? 6 : i % 4 ? 3 : 0), c = ['#ff8fc7', '#ffc93c', '#ff6b86', '#b38bff', '#ff8fc7'][i]; return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + c + '"/><circle cx="' + (x - 2) + '" cy="' + (y - 2) + '" r="2.5" fill="#fff" opacity=".5"/><circle cx="' + x + '" cy="' + y + '" r="2.4" fill="#fff6c2"/>'; }).join('') + '<path d="M30 46 Q60 38 90 46" stroke="#4fae5a" stroke-width="2" fill="none"/>';
      case 'helm': return g('#c3cad6') + '<path d="M31 53 Q31 25 60 25 Q89 25 89 53 L81 53 L81 46 L39 46 L39 53Z" fill="url(#' + id + ')" stroke="#7d8798" stroke-width="1.8" stroke-linejoin="round"/><path d="M60 25 Q67 8 82 11 Q71 17 64 28" fill="#ff5c7a" stroke="#c9304f" stroke-width="1.5"/><path d="M42 33 Q50 28 58 28" stroke="#fff" stroke-width="2.5" opacity=".6" fill="none" stroke-linecap="round"/>';
      case 'muetze': return g(robe) + '<path d="M32 47 Q33 21 60 21 Q87 21 88 47Z" fill="url(#' + id + ')" stroke="' + dunkler(robe, .6) + '" stroke-width="1.8"/><rect x="30" y="42" width="60" height="9" rx="4.5" fill="#fff" stroke="#d9d4ea" stroke-width="1.2"/><circle cx="60" cy="17" r="7" fill="#fff" stroke="#d9d4ea" stroke-width="1.2"/>';
      case 'hasen': return '<ellipse cx="46" cy="18" rx="7" ry="20" fill="#fff" stroke="#e0d8f0" stroke-width="1.5" transform="rotate(-12 46 34)"/><ellipse cx="46" cy="20" rx="3.5" ry="14" fill="#ffb3c6" transform="rotate(-12 46 34)"/><ellipse cx="74" cy="18" rx="7" ry="20" fill="#fff" stroke="#e0d8f0" stroke-width="1.5" transform="rotate(12 74 34)"/><ellipse cx="74" cy="20" rx="3.5" ry="14" fill="#ffb3c6" transform="rotate(12 74 34)"/><path d="M36 40 Q60 30 84 40" stroke="#ff8fc7" stroke-width="4" fill="none" stroke-linecap="round"/>';
      case 'magierhut': return g('#3a2a8a') + '<path d="M26 44 Q60 52 94 44 L72 6 Q64 -6 52 2 L60 10Z" fill="url(#' + id + ')" stroke="#22175e" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="60" cy="45" rx="37" ry="7.5" fill="url(#' + id + ')" stroke="#22175e" stroke-width="1.8"/><path d="M30 43 Q60 50 90 43" stroke="#ffc93c" stroke-width="3.5" fill="none"/><circle cx="56" cy="26" r="2" fill="#ffe17a"/><circle cx="68" cy="20" r="1.5" fill="#fff"/><path d="M62 33 a5 5 0 1 0 6 -6 a4 4 0 1 1 -6 6Z" fill="#ffe17a"/>';
      case 'sternenkrone': return '<g>' + [38, 49, 60, 71, 82].map((x, i) => { const y = i === 2 ? 14 : i % 4 ? 22 : 30, r = i === 2 ? 10 : 7; return '<polygon points="' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const w = (k * 36 - 90) * Math.PI / 180, rr = k % 2 ? r * .45 : r; return (x + rr * Math.cos(w)).toFixed(1) + ',' + (y + rr * Math.sin(w)).toFixed(1); }).join(' ') + '" fill="#ffe17a" stroke="#f2a900" stroke-width="1.2"/>'; }).join('') + '</g><path d="M34 42 Q60 32 86 42" stroke="#ffc93c" stroke-width="4" fill="none" stroke-linecap="round"/>';
      default: return extra.hut[art] ? extra.hut[art](robe, zauber) : '';
    }
  }

  /* ---------- Monster ---------- */
  const KOERPER = {
    blob: 'M20 112 Q10 60 40 38 Q70 18 100 38 Q130 60 120 112 Q110 126 95 116 Q82 128 70 116 Q58 128 45 116 Q30 126 20 112Z',
    rund: 'M70 22 A50 50 0 1 1 69.9 22Z',
    zacken: 'M24 116 Q16 90 20 72 L32 46 L50 36 L58 18 L70 32 L82 18 L90 36 L108 46 L120 72 Q124 90 116 116 Q70 128 24 116Z',
    tropfen: 'M70 12 Q120 70 112 98 Q104 128 70 128 Q36 128 28 98 Q20 70 70 12Z'
  };

  function monster(art, klasse) {
    const f = art.farbe, k = dunkler(f, .58), ak = art.akzent || heller(f, .3);
    const iK = neueId('mk'), iF = neueId('mf'), iA = neueId('ma'), iS = neueId('ms');
    let s = '<svg class="' + (klasse || 'monster') + '" viewBox="0 0 140 140" xmlns="http://www.w3.org/2000/svg"><defs>' + radial(iK, f) + linear(iF, dunkler(f, .85)) + radial(iA, ak) +
      '<filter id="' + iS + '" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>';
    s += '<ellipse cx="70" cy="131" rx="44" ry="6" fill="#140c3a" opacity=".28" filter="url(#' + iS + ')"/>';
    if (art.extra === 'hoerner') s += '<path d="M40 46 Q26 20 34 6 Q46 26 55 37Z M100 46 Q114 20 106 6 Q94 26 85 37Z" fill="#fff4dc" stroke="#d8c79f" stroke-width="1.8" stroke-linejoin="round"/>';
    if (art.extra === 'ohren') s += '<ellipse cx="34" cy="40" rx="14" ry="18" fill="url(#' + iK + ')" stroke="' + k + '" stroke-width="1.8"/><ellipse cx="106" cy="40" rx="14" ry="18" fill="url(#' + iK + ')" stroke="' + k + '" stroke-width="1.8"/><ellipse cx="34" cy="41" rx="7" ry="10" fill="#ff9db0" opacity=".85"/><ellipse cx="106" cy="41" rx="7" ry="10" fill="#ff9db0" opacity=".85"/>';
    if (art.extra === 'antennen') s += '<path d="M56 30 Q50 12 42 8 M84 30 Q90 12 98 8" stroke="' + k + '" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="42" cy="8" r="6.5" fill="url(#' + iA + ')"/><circle cx="98" cy="8" r="6.5" fill="url(#' + iA + ')"/>';
    if (art.extra === 'blatt') s += '<path d="M70 26 Q58 4 78 0 Q88 14 72 26Z" fill="#5fcf6a" stroke="#2f8f43" stroke-width="1.8"/><path d="M71 24 Q72 12 78 4" stroke="#2f8f43" stroke-width="1.2" fill="none"/>';
    if (art.extra === 'flammen') s += '<path d="M46 42 Q40 18 52 10 Q52 24 60 28 Q62 8 72 2 Q74 20 82 26 Q88 12 96 14 Q94 30 92 44Z" fill="url(#' + iA + ')" opacity=".95"/>';
    // Körper
    s += '<path d="' + KOERPER[art.koerper] + '" fill="url(#' + iK + ')" stroke="' + k + '" stroke-width="2" stroke-linejoin="round"/>';
    s += '<ellipse cx="70" cy="98" rx="28" ry="17" fill="#fff" opacity=".2"/>';
    s += '<ellipse cx="46" cy="44" rx="14" ry="8" fill="#fff" opacity=".35" transform="rotate(-25 46 44)"/>';
    // Füße
    s += '<ellipse cx="48" cy="121" rx="13" ry="8" fill="url(#' + iF + ')" stroke="' + k + '" stroke-width="1.8"/><ellipse cx="92" cy="121" rx="13" ry="8" fill="url(#' + iF + ')" stroke="' + k + '" stroke-width="1.8"/>';
    // Augen
    const augen = art.augen === 1 ? [70] : art.augen === 3 ? [50, 70, 90] : [54, 86];
    augen.forEach(x => {
      const r = art.augen === 1 ? 17 : 11.5;
      s += '<circle cx="' + x + '" cy="64" r="' + r + '" fill="#fff" stroke="' + k + '" stroke-width="1.5"/><circle class="pupille" cx="' + (x + 1.5) + '" cy="65.5" r="' + (r * 0.52) + '" fill="#2b2350"/><circle cx="' + (x + 4) + '" cy="61" r="' + (r * 0.2) + '" fill="#fff"/><circle cx="' + (x - 1) + '" cy="69" r="' + (r * 0.09) + '" fill="#fff" opacity=".8"/>';
    });
    // Mund
    if (art.mund === 'zahn') s += '<path d="M54 90 Q70 103 86 90 Q70 96 54 90Z" fill="#5a1f3a" stroke="' + k + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M61 91.5 L64.5 98 L68 93Z M73 93 L76.5 98 L80 91.5Z" fill="#fff"/>';
    else if (art.mund === 'o') s += '<ellipse cx="70" cy="94" rx="7" ry="8" fill="#5a1f3a"/><ellipse cx="70" cy="97" rx="4" ry="3" fill="#ff7d93"/>';
    else s += '<path d="M53 88 Q70 104 87 88" fill="none" stroke="#5a1f3a" stroke-width="3" stroke-linecap="round"/>';
    s += '<ellipse cx="44" cy="82" rx="6" ry="3.5" fill="#ff7d93" opacity=".35"/><ellipse cx="96" cy="82" rx="6" ry="3.5" fill="#ff7d93" opacity=".35"/>';
    s += '</svg>';
    return s;
  }

  /* ---------- Landschaften für Gebiete und Arena ---------- */
  const SZENEN = {
    wiese:  { himmel: ['#7fd0ff', '#d9f3ff'], licht: '#fff6b0', huegel: ['#9fe07a', '#6cc653', '#43a843'] },
    wald:   { himmel: ['#7cc9b0', '#d6f2e4'], licht: '#e9ffd9', huegel: ['#5fb37a', '#3d9460', '#2a7449'] },
    markt:  { himmel: ['#ffb36b', '#ffe6bf'], licht: '#fff2c4', huegel: ['#f2c177', '#dfa055', '#c47f3a'] },
    wolken: { himmel: ['#8e7cff', '#d9d4ff'], licht: '#ffffff', huegel: ['#c9cfff', '#a5b0f5', '#8391e6'] },
    // Welten 5–8 (ohne Wolken: Höhle, Riff, Nacht; Sonne nur wo es passt)
    hoehle: { himmel: ['#2a2156', '#5b4a9e'], licht: '#bfe9ff', huegel: ['#4a3d82', '#3a2f6b', '#2b2352'], ohneWolken: true, ohneSonne: true },
    riff:   { himmel: ['#1f8fc9', '#8fe0f2'], licht: '#e9fbff', huegel: ['#3fb3c8', '#f2d59a', '#e3bd72'], ohneWolken: true },
    vulkan: { himmel: ['#ff7a45', '#ffd28a'], licht: '#fff0b0', huegel: ['#8a4a3a', '#6b3529', '#4f251d'] },
    sterne: { himmel: ['#17124a', '#4b3a9a'], licht: '#fff8d0', huegel: ['#3a2f7a', '#2c2366', '#211a4f'], ohneWolken: true }
  };
  function kristall(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 -34 L9 -12 L5 0 L-5 0 L-9 -12Z" fill="' + c + '" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><path d="M0 -34 L3 -12 L0 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/><path d="M-12 0 L-16 -16 L-8 -6Z M12 0 L17 -18 L8 -5Z" fill="' + heller(c, .2) + '"/></g>'; }
  function koralle(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" stroke="' + c + '" stroke-width="5" stroke-linecap="round" fill="none"><path d="M0 0 V-26 M0 -14 Q-10 -18 -12 -30 M0 -18 Q10 -22 12 -34"/></g>'; }
  function blase(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>'; }
  function stern(x, y, r, o) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + r + ')" d="M0 -3 L.8 -.8 L3 0 L.8 .8 L0 3 L-.8 .8 L-3 0 L-.8 -.8Z" fill="#fff8d0" opacity="' + o + '"/>'; }
  function wolke(x, y, s, o) { return '<g opacity="' + (o || .85) + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="0" cy="0" rx="26" ry="11" fill="#fff"/><circle cx="-10" cy="-6" r="11" fill="#fff"/><circle cx="8" cy="-9" r="14" fill="#fff"/></g>'; }
  function baum(x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-3" y="-4" width="6" height="16" rx="2" fill="#7a4a2a"/><path d="M0 -40 L18 -4 L-18 -4Z" fill="' + c + '"/><path d="M0 -52 L14 -24 L-14 -24Z" fill="' + heller(c, .15) + '"/></g>'; }
  function haus(x, y, s, wand, dach) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-16" y="-22" width="32" height="24" rx="2" fill="' + wand + '"/><path d="M-20 -20 L0 -38 L20 -20Z" fill="' + dach + '"/><rect x="-5" y="-12" width="10" height="14" rx="2" fill="#7a4a2a"/><rect x="-13" y="-17" width="6" height="6" rx="1" fill="#ffe9a6"/><rect x="7" y="-17" width="6" height="6" rx="1" fill="#ffe9a6"/></g>'; }
  function blume(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><line x1="0" y1="0" x2="0" y2="-9" stroke="#3f9a3f" stroke-width="1.5"/><circle cx="0" cy="-11" r="3.4" fill="' + c + '"/><circle cx="0" cy="-11" r="1.3" fill="#fff6c2"/></g>'; }

  function szene(id) {
    const z = SZENEN[id] || SZENEN.wiese, iH = neueId('sh'), iL = neueId('sl');
    let s = '<svg class="szene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' +
      '<linearGradient id="' + iH + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + z.himmel[0] + '"/><stop offset="1" stop-color="' + z.himmel[1] + '"/></linearGradient>' +
      '<radialGradient id="' + iL + '"><stop offset="0" stop-color="' + z.licht + '"/><stop offset="1" stop-color="' + z.licht + '" stop-opacity="0"/></radialGradient></defs>';
    s += '<rect width="400" height="220" fill="url(#' + iH + ')"/>';
    if (id === 'sterne') for (let i = 0; i < 26; i++) s += stern((i * 73) % 400, 8 + (i * 37) % 120, .8 + (i % 3) * .4, .5 + (i % 4) * .15);
    if (id === 'riff') s += '<path d="M60 0 L110 0 L170 220 L120 220Z M220 0 L250 0 L300 220 L270 220Z" fill="#fff" opacity=".12"/>';   // Lichtstrahlen
    s += '<circle cx="320" cy="48" r="70" fill="url(#' + iL + ')"/>' + (z.ohneSonne ? '' : '<circle cx="320" cy="48" r="20" fill="' + z.licht + '" opacity=".9"/>');
    if (id === 'sterne') s += '<circle cx="328" cy="42" r="17" fill="#17124a" opacity=".85"/>';   // Mondsichel
    if (!z.ohneWolken) s += wolke(70, 40, 1, .8) + wolke(220, 26, .7, .6) + wolke(370, 80, .8, .5);
    if (id === 'hoehle') s += '<path d="M0 0 H400 V18 L380 40 L366 16 L340 52 L320 18 L290 34 L262 14 L240 46 L214 16 L188 30 L160 12 L134 48 L110 16 L84 36 L60 14 L36 42 L18 16 L0 30Z" fill="#1d1640"/>';   // Tropfsteine
    if (id === 'vulkan') s += '<path d="M150 150 L205 62 Q215 54 228 62 L290 150Z" fill="#6b3529"/><path d="M205 62 Q215 54 228 62 L222 80 Q216 90 212 78Z" fill="#ff6a2a"/><path d="M214 70 Q206 100 196 120 M220 72 Q230 104 244 126" stroke="#ff8a3d" stroke-width="4" fill="none" stroke-linecap="round"/>' + wolke(216, 40, .9, .45) + wolke(236, 22, .7, .35);
    if (id === 'wolken') s += wolke(120, 120, 1.6, .9) + wolke(300, 135, 1.8, .9);
    // hintere Hügel
    s += '<path d="M0 150 Q70 105 150 135 T300 120 T400 130 V220 H0Z" fill="' + z.huegel[0] + '"/>';
    if (id === 'wald') for (let i = 0; i < 9; i++) s += baum(20 + i * 46, 140 - (i % 3) * 6, .8 + (i % 2) * .2, i % 2 ? '#2f8a55' : '#3a9a62');
    if (id === 'markt') s += haus(60, 140, 1, '#ffe2c2', '#d9583b') + haus(130, 132, .8, '#fff1dc', '#5b8cff') + haus(290, 136, .9, '#ffe9c9', '#8e5bea');
    if (id === 'wolken') s += '<g transform="translate(300 118)"><rect x="-26" y="-30" width="52" height="30" fill="#eef0ff"/><rect x="-36" y="-50" width="16" height="50" fill="#f6f7ff"/><rect x="20" y="-50" width="16" height="50" fill="#f6f7ff"/><path d="M-38 -50 L-28 -66 L-18 -50Z M18 -50 L28 -66 L38 -50Z" fill="#8e5bea"/><rect x="-6" y="-16" width="12" height="16" rx="6" fill="#8391e6"/></g>';
    if (id === 'hoehle') s += kristall(70, 150, 1, '#7fe3ff') + kristall(300, 146, 1.2, '#e0a8ff') + kristall(350, 152, .8, '#7fe3ff');
    if (id === 'sterne') s += '<g transform="translate(90 150)"><rect x="-14" y="-90" width="28" height="90" fill="#5b4bc4"/><path d="M-20 -90 L0 -122 L20 -90Z" fill="#ffd23f"/><rect x="-5" y="-70" width="10" height="14" rx="5" fill="#fff3a6"/><rect x="-5" y="-38" width="10" height="14" rx="5" fill="#fff3a6"/><path d="M-18 0 V-8 H18 V0Z" fill="#4337a0"/></g>';
    s += '<path d="M0 170 Q100 140 200 162 T400 158 V220 H0Z" fill="' + z.huegel[1] + '"/>';
    s += '<path d="M0 195 Q120 178 240 192 T400 188 V220 H0Z" fill="' + z.huegel[2] + '"/>';
    if (id === 'wiese') ['#ff8fc7', '#ffc93c', '#fff', '#ff6b86', '#b38bff', '#ffc93c', '#fff'].forEach((c, i) => { s += blume(30 + i * 55, 186 + (i % 2) * 8, c); });
    if (id === 'hoehle') s += kristall(170, 200, .7, '#ff9de0') + kristall(250, 204, .6, '#7fe3ff');
    if (id === 'riff') { s += koralle(40, 200, 1, '#ff6b86') + koralle(110, 206, .8, '#ffb03c') + koralle(330, 202, 1.1, '#b38bff') + koralle(380, 208, .7, '#ff6b86'); [[90, 120, 4], [100, 96, 3], [260, 110, 5], [270, 80, 3], [360, 60, 4]].forEach(b => { s += blase(b[0], b[1], b[2]); }); }
    if (id === 'vulkan') s += '<path d="M0 214 Q60 206 120 212 T240 208 T400 212" stroke="#ff8a3d" stroke-width="3" fill="none" opacity=".8"/>';
    if (id === 'wald') s += '<g transform="translate(60 196)"><rect x="-3" y="-8" width="6" height="8" fill="#fff4dc"/><ellipse cx="0" cy="-9" rx="10" ry="6" fill="#ff5c7a"/><circle cx="-3" cy="-11" r="1.6" fill="#fff"/><circle cx="4" cy="-9" r="1.3" fill="#fff"/></g>';
    s += '</svg>';
    return s;
  }

  function muenze(gr) {
    const id = neueId('mu'), g = gr || 22;
    return '<svg viewBox="0 0 24 24" width="' + g + '" height="' + g + '" aria-hidden="true"><defs>' + radial(id, '#ffc93c') + '</defs><circle cx="12" cy="12" r="10.5" fill="url(#' + id + ')"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="#d99a00" stroke-width="1.2" opacity=".7"/><path d="M9 8.5h6l-6 7h6" stroke="#b07800" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function medaille(farbe, zeichen, aus) {
    const id = neueId('md'), f = aus ? '#cfc8e6' : farbe;
    return '<svg class="medaille" viewBox="0 0 60 70" aria-hidden="true"><defs>' + radial(id, f) + '</defs>' +
      '<path d="M18 2 L28 26 L22 30 L10 4Z" fill="' + (aus ? '#ddd7ee' : '#5b8cff') + '"/><path d="M42 2 L32 26 L38 30 L50 4Z" fill="' + (aus ? '#ddd7ee' : '#ff5c7a') + '"/>' +
      '<circle cx="30" cy="44" r="22" fill="url(#' + id + ')"/><circle cx="30" cy="44" r="16.5" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>' +
      '<text x="30" y="' + (zeichen.length > 2 ? 49 : 51) + '" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="' + (zeichen.length > 2 ? 13 : 19) + '" fill="#fff">' + zeichen + '</text></svg>';
  }

  /* Landschaft als CSS-Hintergrundbild (statt eingebettetem SVG-Element).
     Safari 15 (iPad Air 2) hat das eingebettete SVG über Text und Knöpfe gelegt. */
  function szeneHintergrund(id) {
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(szene(id)) + '")';
  }

  return { avatar, monster, szene, szeneHintergrund, muenze, medaille, dunkler, heller, extra };
})();
