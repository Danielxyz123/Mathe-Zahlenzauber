/* =====================================================================
   ZAHLENZAUBER – Ränge des Avatars
   ===================================================================== */
ZZ.welt = ZZ.welt || {};
(function (W) {

  /* Ränge: der Avatar verändert sich sichtbar mit jedem Rang */
  W.RAENGE = [
    { ab: 1, name: 'Zauberlehrling', neu: 'Dein Abenteuer beginnt.' },
    { ab: 3, name: 'Zauberschüler', neu: 'Dein Umhang hat jetzt einen goldenen Saum.' },
    { ab: 6, name: 'Zauberer', neu: 'Du trägst jetzt einen Zauberkragen.' },
    { ab: 10, name: 'Magier', neu: 'Eine magische Aura umgibt dich.' },
    { ab: 15, name: 'Erzmagier', neu: 'Dein Stab trägt einen Kristall, und Zauberkugeln schweben um dich.' },
    { ab: 21, name: 'Großmeister', neu: 'Goldene Strahlen und Glitzer: Du bist ein Großmeister!' }
  ];
})(ZZ.welt);
