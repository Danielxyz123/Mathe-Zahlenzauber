/* =====================================================================
   ZAHLENZAUBER – Bildschirm: Laden (Ausrüstung für den Avatar)
   ===================================================================== */
(function () {
  'use strict';
  const G = ZZ.spiel, Z = G.zustand, B = ZZ.balance;
  const { SHOP, RAENGE } = ZZ.welt;
  const $ = (...a) => G.$(...a);
  const av = (...a) => G.av(...a);
  const el = (...a) => G.el(...a);
  const erstellen = (...a) => G.erstellen(...a);
  const kopfzeile = (...a) => G.kopfzeile(...a);
  const muenzIcon = (...a) => G.muenzIcon(...a);
  const piep = (...a) => G.piep(...a);
  const rang = (...a) => G.rang(...a);
  const speichern = (...a) => G.speichern(...a);
  const sprechToast = (...a) => G.sprechToast(...a);
  const zeige = (...a) => G.zeige(...a);
  const TON = G.TON;

  /* ===== Ausrüstung ===== */
  function ausruestung() {
    zeige('s-ausruestung');
    kopfzeile('#kopf-a');
    $('#a-vorschau').innerHTML = ZZ.kunst.avatar(av(Z.P), 'avatar gross');
    const bereiche = [['hut', 'Kopf'], ['brille', 'Brille'], ['robe', 'Umhang'], ['muster', 'Umhang-Muster'], ['zauber', 'Zauberfarbe']];
    const meinRang = rang(Z.P);
    const c = $('#a-shop'); c.innerHTML = '';
    bereiche.forEach(([key, titel]) => {
      const sek = el('section', 'shop-gruppe', '<h3>' + titel + '</h3>');
      const grid = el('div', 'shop-grid');
      const extraItems = ZZ.items.filter(i => i.kategorie === key).map(i => ({ id: i.id, name: i.name, herkunft: i.herkunft || 'Spezial' }));
      SHOP[key].concat(extraItems).forEach(item => {
        const hat = Z.P.besitz[key].indexOf(item.id) >= 0;
        const an = av(Z.P)[key] === item.id;
        const rangFehlt = !hat && item.rang && meinRang < item.rang;
        let vor;
        if (key === 'hut' || key === 'brille' || key === 'muster') vor = ZZ.kunst.avatar(av(Z.P, { [key]: item.id }), 'avatar shop');
        else vor = '<span class="farbklecks" style="background:' + item.id + '"></span>';
        const preis = hat ? (an ? 'Angezogen' : 'Anziehen') : item.herkunft ? 'Nur: ' + item.herkunft : rangFehlt ? 'ab ' + RAENGE[item.rang].name : muenzIcon() + item.preis;
        const b = el('button', 'shop-item' + (an ? ' an' : '') + (hat ? '' : ' gesperrt') + (rangFehlt || (!hat && item.herkunft) ? ' rangsperre' : '') + (item.herkunft ? ' spezial' : ''), vor + '<span class="iname">' + item.name + '</span><span class="preis">' + preis + '</span>');
        b.onclick = () => {
          if (hat) { Z.P.avatar[key] = item.id; speichern(); ausruestung(); return; }
          if (item.herkunft) { sprechToast('Das gibt es nur hier: ' + item.herkunft); return; }
          if (rangFehlt) { sprechToast('Erreiche erst den Rang ' + RAENGE[item.rang].name + ' (Stufe ' + RAENGE[item.rang].ab + ')'); return; }
          if (Z.P.muenzen < item.preis) { b.classList.add('wackeln'); setTimeout(() => b.classList.remove('wackeln'), 500); sprechToast('Dir fehlen noch ' + (item.preis - Z.P.muenzen) + ' Münzen'); return; }
          Z.P.muenzen -= item.preis; Z.P.besitz[key].push(item.id); Z.P.avatar[key] = item.id; piep(TON.kauf); speichern(); ausruestung();
        };
        grid.appendChild(b);
      });
      sek.appendChild(grid); c.appendChild(sek);
    });
    $('#a-bearbeiten').onclick = () => erstellen(Z.P);
  }

  Object.assign(G, { ausruestung });
})();
