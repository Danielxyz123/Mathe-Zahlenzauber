/* =====================================================================
   ZAHLENZAUBER – Aussehen des Kindes: Kopf, Gesicht, Frisuren, Haarschmuck
   Der Körper (Umhang, Zauberstab, Hut, Brille, Rang-Leuchten) steht in grafik/kunst.js
   (ZZ.kunst.avatar). Von dort werden die Ebenen hier aufgerufen:
     hinten(a, H)  Haare hinter dem Kopf      vorne(a, H)  Ohren, Kopf, Gesicht, Haare vorne, Haarschmuck
   Neue Frisur = Eintrag in FRISUREN (Name, für wen sie zuerst angeboten wird, hinten/vorne).
   Neue Auswahl im Editor = Liste hier + Gruppe in grafik/avatar-editor.js.

   Felder im Profil (P.avatar), alle freiwillig, fehlende bekommen einen Standard:
     typ 'maedchen'|'junge', haut, haar, frisur, augen, mund, sommersprossen (true/false),
     schmuck, schmuckFarbe  (dazu aus dem Laden: robe, hut, brille, muster, zauber)
   ===================================================================== */
(function () {
  'use strict';

  const HAUT = ['#fde3cf', '#f9dcc4', '#f2c9a0', '#e2b083', '#d9a066', '#b97d4f', '#a8714a', '#7d4f30', '#6e4428', '#4f2f1c'];
  const HAAR = [['#1f1510', 'Schwarz'], ['#2b1d14', 'Dunkelbraun'], ['#6b3e1f', 'Braun'], ['#a0662f', 'Hellbraun'], ['#c8772e', 'Kupfer'], ['#d94b2b', 'Rot'],
    ['#f2d16b', 'Blond'], ['#fbe7a8', 'Hellblond'], ['#d9d4e6', 'Silber'], ['#8e5bea', 'Lila'], ['#ff8fc7', 'Rosa'], ['#4d8bff', 'Blau'], ['#2fbf9f', 'Türkis']];
  const AUGEN = [['#6b3e1f', 'Braun'], ['#3a2516', 'Dunkelbraun'], ['#3a7bd5', 'Blau'], ['#3f9a4f', 'Grün'], ['#7d8798', 'Grau'], ['#c8862e', 'Bernstein'], ['#8e5bea', 'Zauberlila']];
  const MUND = [['laecheln', 'Lächeln'], ['lachen', 'Lachen'], ['grinsen', 'Grinsen'], ['zahnluecke', 'Zahnlücke'], ['frech', 'Frech']];
  const SCHMUCK = [['keiner', 'Ohne'], ['schleife', 'Schleife'], ['haarreif', 'Haarreif'], ['spange', 'Sternspange'], ['blume', 'Blume'], ['stirnband', 'Stirnband'], ['kappe', 'Kappe']];
  const SCHMUCKFARBE = ['#ff5c7a', '#ff8fc7', '#ffc93c', '#4d8bff', '#3fae6a', '#8e5bea', '#ffffff'];

  /* Frisuren: fuer = wem sie im Editor zuerst gezeigt werden (alle sind für alle wählbar) */
  const FRISUREN = {};
  const reihenfolge = [];
  function frisur(id, def) { FRISUREN[id] = def; reihenfolge.push(id); }

  const pfad = (d, H, extra) => '<path d="' + d + '" fill="url(#' + H.iK + ')" stroke="' + H.kHaar + '" stroke-width="1.8" stroke-linejoin="round"' + (extra || '') + '/>';
  const glanz = d => '<path d="' + d + '" stroke="#fff" stroke-width="2.4" opacity=".35" fill="none" stroke-linecap="round"/>';
  const kreis = (x, y, r, H) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + H.iK + ')" stroke="' + H.kHaar + '" stroke-width="1.5"/>';
  // Pony mit Mittelscheitel (lang, Zöpfe, Bob …)
  const MITTELSCHEITEL = 'M32 66 Q30 34 60 32 Q90 34 88 66 Q86 50 76 45 Q66 42 61 38 Q58 43 48 45 Q36 50 32 66Z';

  frisur('kurz', { name: 'Kurz', fuer: 'junge',
    vorne: H => pfad('M33 60 Q34 33 60 33 Q86 33 87 60 Q77 45 60 49 Q43 45 33 60Z', H) + glanz('M44 40 Q54 35 66 37') });
  frisur('strubbel', { name: 'Strubbelig', fuer: 'junge',
    vorne: H => pfad('M34 46 L30 30 L44 38 L46 22 L56 34 L62 18 L68 33 L78 22 L80 38 L91 31 L86 47Z', H) +
      pfad('M33 61 Q33 36 60 35 Q87 36 87 61 Q83 50 76 51 L72 45 L66 51 L60 44 L54 51 L48 45 L44 52 Q37 52 33 61Z', H) + glanz('M46 41 Q55 37 66 39') });
  frisur('scheitel', { name: 'Seitenscheitel', fuer: 'junge',
    vorne: H => pfad('M32 63 Q31 34 60 32 Q89 34 88 63 Q86 50 80 46 Q70 54 46 50 Q37 53 32 63Z', H) + pfad('M46 50 Q58 36 81 45 Q70 40 54 44Z', H) + glanz('M50 41 Q62 35 76 40') });
  frisur('igel', { name: 'Igelfrisur', fuer: 'junge',
    vorne: H => pfad('M34 58 Q33 40 42 34 L40 26 L48 31 L50 22 L56 29 L60 19 L64 29 L70 22 L72 31 L80 26 L78 34 Q87 40 86 58 Q78 46 60 46 Q42 46 34 58Z', H) + glanz('M46 36 Q56 31 68 33') });
  frisur('locken', { name: 'Locken', fuer: 'beide',
    vorne: H => [36, 46, 56, 66, 76, 84].map((x, i) => kreis(x, 44 + (i % 2) * 3, 9.5, H)).join('') + kreis(31, 55, 7, H) + kreis(89, 55, 7, H) });
  frisur('afro', { name: 'Afro', fuer: 'beide',
    hinten: H => '<circle cx="60" cy="52" r="37" fill="url(#' + H.iK + ')" stroke="' + H.kHaar + '" stroke-width="2"/>' +
      [[26, 46], [30, 30], [42, 19], [60, 15], [78, 19], [90, 30], [94, 46], [90, 66], [30, 66]].map(([x, y]) => kreis(x, y, 9, H)).join(''),
    vorne: H => [38, 47, 56, 64, 73, 82].map((x, i) => kreis(x, 41 + (i % 2) * 3, 7, H)).join('') });
  frisur('bob', { name: 'Bob', fuer: 'maedchen',
    hinten: H => pfad('M30 58 Q28 90 36 92 L84 92 Q92 90 90 58Z', H),
    vorne: H => pfad('M32 62 Q31 34 60 32 Q89 34 88 62 Q86 54 82 54 Q60 47 38 54 Q34 54 32 62Z', H) + glanz('M44 39 Q54 34 66 36') });
  frisur('lang', { name: 'Lang', fuer: 'maedchen',
    hinten: H => pfad('M32 60 Q26 92 30 112 Q36 118 44 112 L76 112 Q84 118 90 112 Q94 92 88 60Z', H) + '<path d="M40 96 Q44 104 40 112 M80 96 Q76 104 80 112" stroke="' + H.kHaar + '" stroke-width="1.5" fill="none" opacity=".6"/>',
    vorne: H => pfad(MITTELSCHEITEL, H) + glanz('M42 42 Q50 38 56 39') });
  frisur('zoepfe', { name: 'Zöpfe', fuer: 'maedchen',
    hinten: H => [30, 90].map(x => [76, 88, 100, 112].map((y, i) => '<ellipse cx="' + (x + (x < 60 ? -1 : 1) * i * .6) + '" cy="' + y + '" rx="' + (7.5 - i * .6) + '" ry="7" fill="url(#' + H.iK + ')" stroke="' + H.kHaar + '" stroke-width="1.5"/>').join('') +
      '<path d="M' + (x - 5) + ' 120 l-2 9 l7 -4 l7 4 l-2 -9Z" fill="url(#' + H.iK + ')" stroke="' + H.kHaar + '" stroke-width="1.2"/><circle cx="' + x + '" cy="119" r="3.2" fill="' + H.schmuckFarbe + '"/>').join('') +
      pfad('M32 60 Q30 76 34 80 L86 80 Q90 76 88 60Z', H),
    vorne: H => pfad(MITTELSCHEITEL, H) + glanz('M42 42 Q50 38 56 39') });
  frisur('pferdeschwanz', { name: 'Pferdeschwanz', fuer: 'maedchen',
    hinten: H => pfad('M42 38 Q20 40 20 66 Q20 90 30 104 Q24 84 32 70 Q38 58 46 50Z', H) + '<path d="M32 74 Q26 86 30 100" stroke="' + H.kHaar + '" stroke-width="1.3" fill="none" opacity=".6"/>',
    vorne: H => pfad('M33 61 Q33 33 60 33 Q87 33 87 61 Q70 43 54 44 Q38 46 33 61Z', H) + '<rect x="34" y="36" width="9" height="6" rx="3" fill="' + H.schmuckFarbe + '" transform="rotate(-30 39 39)"/>' + glanz('M44 40 Q54 35 66 37') });
  frisur('dutt', { name: 'Dutt', fuer: 'maedchen',
    vorne: H => kreis(60, 27, 11, H) + '<path d="M52 33 Q60 36 68 33" stroke="' + H.schmuckFarbe + '" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      pfad('M33 61 Q33 34 60 34 Q87 34 87 61 Q80 47 60 46 Q40 47 33 61Z', H) + glanz('M44 41 Q54 36 66 38') });
  frisur('zweidutts', { name: 'Zwei Dutts', fuer: 'maedchen',
    vorne: H => kreis(37, 36, 10, H) + kreis(83, 36, 10, H) + pfad(MITTELSCHEITEL, H) + glanz('M42 42 Q50 38 56 39') });

  /* ---------- Gesicht ---------- */
  function augen(a, H) {
    const iris = a.augen || '#6b3e1f', braue = H.dunkler(a.haar || '#6b3e1f', .75);
    let s = '';
    [50, 70].forEach((x, i) => {
      const id = H.neueId('ir');
      s += '<defs><radialGradient id="' + id + '" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="' + H.heller(iris, .35) + '"/><stop offset="1" stop-color="' + H.dunkler(iris, .7) + '"/></radialGradient></defs>';
      s += '<ellipse cx="' + x + '" cy="64" rx="5.2" ry="6" fill="#fff" stroke="' + H.kHaut + '" stroke-width=".8"/>';
      s += '<ellipse cx="' + x + '" cy="64.6" rx="4.1" ry="4.9" fill="url(#' + id + ')"/><circle cx="' + x + '" cy="65" r="2.2" fill="#1d1630"/>';
      s += '<circle cx="' + (x + 1.6) + '" cy="62.4" r="1.6" fill="#fff"/><circle cx="' + (x - 1.4) + '" cy="66.8" r=".8" fill="#fff" opacity=".8"/>';
      s += '<path d="M' + (x - 5.4) + ' 62.5 Q' + x + ' 56.8 ' + (x + 5.4) + ' 62.5" fill="none" stroke="#2b2350" stroke-width="1.4" stroke-linecap="round"/>';   // Lidstrich
      if (H.typ === 'maedchen') {           // Wimpern außen
        const d = i ? 1 : -1;
        s += '<path d="M' + (x + d * 4.6) + ' 60.4 l' + (d * 2.4) + ' -2 M' + (x + d * 5.6) + ' 62.2 l' + (d * 2.6) + ' -.8" stroke="#2b2350" stroke-width="1.2" stroke-linecap="round"/>';
      }
      s += '<path d="M' + (x - 5) + ' ' + (i ? 54.5 : 55) + ' Q' + x + ' 51.5 ' + (x + 5) + ' ' + (i ? 55 : 54.5) + '" fill="none" stroke="' + braue + '" stroke-width="' + (H.typ === 'maedchen' ? 1.6 : 2.2) + '" stroke-linecap="round"/>';
    });
    return s;
  }
  function mund(a) {
    switch (a.mund) {
      case 'lachen': return '<path d="M52.5 73.5 Q60 74.5 67.5 73.5 Q66 82 60 82 Q54 82 52.5 73.5Z" fill="#7a2a3e"/><path d="M55.5 79.5 Q60 77 64.5 79.5 Q62.5 82 60 82 Q57.5 82 55.5 79.5Z" fill="#ff7d93"/><path d="M53.5 74 Q60 75.5 66.5 74 L66 75.6 Q60 77 54 75.6Z" fill="#fff"/>';
      case 'grinsen': return '<path d="M50 72.5 Q60 77 70 72.5 Q67 80.5 60 80.5 Q53 80.5 50 72.5Z" fill="#7a2a3e"/><path d="M51.5 73.4 Q60 77.2 68.5 73.4 L67.6 75.6 Q60 78.6 52.4 75.6Z" fill="#fff"/>';
      case 'zahnluecke': return '<path d="M52 73.5 Q60 75.5 68 73.5 Q66 80.5 60 80.5 Q54 80.5 52 73.5Z" fill="#7a2a3e"/><path d="M53.2 74.2 L58.6 75.2 L58.6 77 L53.8 76Z M61.4 75.2 L66.8 74.2 L66.2 76 L61.4 77Z" fill="#fff"/>';
      case 'frech': return '<path d="M53 75 Q60 79 67 73" fill="none" stroke="#2b2350" stroke-width="2.2" stroke-linecap="round"/><path d="M61 77.4 Q63.5 82.5 66 77" fill="#ff7d93" stroke="#d9586f" stroke-width="1"/>';
      default: return '<path d="M53 74 Q60 80.5 67 74" fill="none" stroke="#2b2350" stroke-width="2.2" stroke-linecap="round"/>';
    }
  }
  function sommersprossen() {
    return [[42, 70], [45, 72.5], [39, 72.8], [44, 68.4], [78, 70], [75, 72.5], [81, 72.8], [76, 68.4]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r=".85" fill="#b5653a" opacity=".55"/>').join('');
  }

  /* ---------- Haarschmuck ---------- */
  function schmuck(a, H) {
    const f = H.schmuckFarbe, k = H.dunkler(f === '#ffffff' ? '#cfc8e6' : f, .7);
    switch (a.schmuck) {
      case 'schleife': return '<g transform="translate(80 38) rotate(15)"><path d="M0 0 L-12 -8 Q-15 0 -12 8Z M0 0 L12 -8 Q15 0 12 8Z" fill="' + f + '" stroke="' + k + '" stroke-width="1.4" stroke-linejoin="round"/><circle r="3.4" fill="' + f + '" stroke="' + k + '" stroke-width="1.4"/></g>';
      case 'haarreif': return '<path d="M33.5 56 Q35 33 60 31.5 Q85 33 86.5 56" fill="none" stroke="' + k + '" stroke-width="5.5" stroke-linecap="round"/><path d="M33.5 56 Q35 33 60 31.5 Q85 33 86.5 56" fill="none" stroke="' + f + '" stroke-width="3.5" stroke-linecap="round"/>';
      case 'spange': return '<polygon transform="translate(78 47) rotate(12)" points="0,-6 1.8,-1.9 6,-1.9 2.6,1 3.8,5.6 0,3 -3.8,5.6 -2.6,1 -6,-1.9 -1.8,-1.9" fill="' + f + '" stroke="' + k + '" stroke-width="1.2" stroke-linejoin="round"/>';
      case 'blume': return '<g transform="translate(81 42)">' + [0, 72, 144, 216, 288].map(w => '<ellipse rx="3.6" ry="5.4" cy="-4.6" fill="' + f + '" stroke="' + k + '" stroke-width="1" transform="rotate(' + w + ')"/>').join('') + '<circle r="3" fill="#fff3a6" stroke="#e0b800" stroke-width="1"/></g>';
      case 'stirnband': return '<path d="M33 52 Q60 40 87 52 L87.6 57 Q60 45 32.4 57Z" fill="' + f + '" stroke="' + k + '" stroke-width="1.3" stroke-linejoin="round"/>';
      case 'kappe': return '<path d="M32 50 Q32 27 60 27 Q88 27 88 50 Q60 44 32 50Z" fill="' + f + '" stroke="' + k + '" stroke-width="1.6"/><path d="M32 50 Q60 43 88 50 Q96 51 100 55 Q80 51 60 52 Q40 52 32 50Z" fill="' + H.dunkler(f === '#ffffff' ? '#e6e1f2' : f, .82) + '" stroke="' + k + '" stroke-width="1.4"/><circle cx="60" cy="27.5" r="2.4" fill="' + k + '"/>';
      default: return '';
    }
  }

  /* typ für ältere Avatare ohne Angabe: aus der Frisur schließen */
  function typVon(a) {
    if (a.typ === 'maedchen' || a.typ === 'junge') return a.typ;
    const f = FRISUREN[a.frisur];
    return f && f.fuer === 'maedchen' ? 'maedchen' : 'junge';
  }

  /* Ebenen für ZZ.kunst.avatar. H kommt von dort (iK = Haar-Verlauf, iH = Haut-Verlauf, kHaar, kHaut, Farbfunktionen). */
  function vorbereiten(a, H) {
    H.typ = typVon(a);
    H.schmuckFarbe = a.schmuckFarbe || '#ff5c7a';
    return FRISUREN[a.frisur] || FRISUREN.kurz;
  }
  function hinten(a, H) {
    const f = vorbereiten(a, H);
    // Hals (vor dem Umhang gezeichnet, darum hier)
    return (f.hinten ? f.hinten(H) : '') + '<rect x="53.5" y="82" width="13" height="13" rx="4" fill="url(#' + H.iH + ')" stroke="' + H.kHaut + '" stroke-width="1.5"/>';
  }
  function vorne(a, H) {
    const f = vorbereiten(a, H);
    let s = '';
    s += [33.5, 86.5].map(x => '<ellipse cx="' + x + '" cy="66" rx="4.6" ry="6.4" fill="url(#' + H.iH + ')" stroke="' + H.kHaut + '" stroke-width="1.5"/><path d="M' + x + ' 63 q' + (x < 60 ? 1.6 : -1.6) + ' 3 0 6" stroke="' + H.kHaut + '" stroke-width="1" fill="none"/>').join('');
    s += '<path d="M33 60 Q33 33 60 34 Q87 33 87 60 Q87 78 76 85 Q68 90 60 90 Q52 90 44 85 Q33 78 33 60Z" fill="url(#' + H.iH + ')" stroke="' + H.kHaut + '" stroke-width="1.8"/>';
    s += augen(a, H);
    s += '<path d="M58.6 69.2 Q60 70.8 61.4 69.2" fill="none" stroke="' + H.kHaut + '" stroke-width="1.4" stroke-linecap="round"/>';   // Nase
    s += '<ellipse cx="43" cy="73" rx="5" ry="3.2" fill="#ff7d93" opacity="' + (H.typ === 'maedchen' ? .5 : .35) + '"/><ellipse cx="77" cy="73" rx="5" ry="3.2" fill="#ff7d93" opacity="' + (H.typ === 'maedchen' ? .5 : .35) + '"/>';
    if (a.sommersprossen) s += sommersprossen();
    s += mund(a);
    s += f.vorne(H);
    s += schmuck(a, H);
    return s;
  }

  // Reihenfolge im Editor: erst typische für dieses Kind, dann für alle, dann die übrigen
  const frisurenFuer = typ => reihenfolge.filter(id => FRISUREN[id].fuer === typ)
    .concat(reihenfolge.filter(id => FRISUREN[id].fuer === 'beide'), reihenfolge.filter(id => FRISUREN[id].fuer !== typ && FRISUREN[id].fuer !== 'beide'));

  /* Standard für neue Kinder */
  const STANDARD = { typ: 'junge', haut: HAUT[2], haar: HAAR[2][0], frisur: 'kurz', augen: AUGEN[0][0], mund: 'laecheln', sommersprossen: false, schmuck: 'keiner', schmuckFarbe: SCHMUCKFARBE[0] };

  window.ZZ = window.ZZ || {};
  ZZ.aussehen = { HAUT, HAAR, AUGEN, MUND, SCHMUCK, SCHMUCKFARBE, FRISUREN, STANDARD, frisur, frisurenFuer, typVon, hinten, vorne,
    get frisuren() { return reihenfolge.slice(); } };
})();
