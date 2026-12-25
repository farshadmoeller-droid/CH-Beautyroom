import { business } from '@/content/site';

/**
 * Kontaktwege von Version 2.
 *
 * Leer heißt: gibt es noch nicht und erscheint nirgends. Die Adressen in
 * ../content/site.ts sind Platzhalter und werden hier absichtlich nicht
 * übernommen – eine erfundene Adresse kostet echte Anfragen.
 *
 * TODO: Sobald es eine E-Mail-Adresse gibt, hier eintragen. Dann
 * verschickt das Terminformular wieder selbst (dafür braucht es zusätzlich
 * die Angaben in .env.local). Dieselbe Adresse gehört auch in
 * ../content/site.ts, von dort lesen Impressum und Datenschutz.
 */
export const kontakt = {
  email: '',
  telefon: '',
  instagram: business.instagramUrl,
  /** Öffnet direkt eine Nachricht an Carina. */
  nachricht: `https://ig.me/m/${business.instagramHandle.replace('@', '')}`,
};
