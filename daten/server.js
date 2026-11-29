/* =====================================================================
   ZAHLENZAUBER – Verbindung zum Server für Elternkonten (Supabase)
   url:        Projekt-Adresse, z. B. 'https://abcdefgh.supabase.co'
   schluessel: der öffentliche „anon / publishable“-Schlüssel des Projekts.
               Er darf im Quelltext stehen: Was jemand damit darf, regeln die Zugriffsregeln
               in supabase/einrichtung.sql (jeder sieht nur seinen eigenen Spielstand).
               NIEMALS den „service_role / secret“-Schlüssel hier eintragen!
   Leer lassen: Das Spiel läuft ohne Konten, die Knöpfe dafür sind ausgeblendet.
   ===================================================================== */
ZZ.server = {
  url: 'https://qxuxyixjfxmptxjlmgns.supabase.co',
  schluessel: 'sb_publishable_sXFl1JdbXhARcAYUIzJK4w_zUJR5sgS'
};
