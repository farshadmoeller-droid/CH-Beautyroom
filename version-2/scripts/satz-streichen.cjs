/**
 * Streicht beim Bauen einen Satz aus dem Tattoo-Formular von Version 1,
 * ohne die Datei dort zu ändern. Findet er den Satz nicht mehr, bricht der
 * Build ab – sonst stünde er nach einer Änderung unbemerkt wieder da.
 */
const SATZ = /Ich tätowiere\s+ausschließlich Frauen, und erst ab 18 Jahren\./;

module.exports = function satzStreichen(quelle) {
  if (!SATZ.test(quelle)) throw new Error('Satz im Tattoo-Formular nicht gefunden – scripts/satz-streichen.cjs prüfen.');
  return quelle.replace(SATZ, 'Ich tätowiere erst ab 18 Jahren.');
};
