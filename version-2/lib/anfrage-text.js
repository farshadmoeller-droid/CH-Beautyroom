import { formatiereDatumLang } from '@/lib/dates';
import { leistungen, termine } from '@/content/site';

/** Macht aus den Formularangaben eine Nachricht, wie man sie selbst tippen würde. */
export function anfrageText(daten) {
  const w = (n) => String(daten.get(n) ?? '').trim();
  const zeile = (name, wert) => (wert ? `${name}: ${wert}` : null);
  const tattoo = w('art') === 'tattoo';
  const bilder = daten.getAll('referenzbilder').length;
  const zeilen = tattoo
    ? [
        zeile('Motividee', w('motiv')),
        zeile('Körperstelle', w('koerperstelle')),
        zeile('Größe', w('groesse')),
        zeile('Wunschzeitraum', w('zeitraum')),
        zeile('Erstes Tattoo', w('erstesTattoo')),
        'Ich bin mindestens 18 Jahre alt.',
        bilder ? 'Referenzbilder schicke ich gleich hinterher.' : null,
      ]
    : [
        zeile('Leistung', leistungen.find((l) => l.id === w('leistung'))?.titel),
        zeile('Wunschtag', w('datum') && formatiereDatumLang(w('datum'))),
        zeile('Uhrzeit', termine.zeitfenster.find((f) => f.id === w('zeitfenster'))?.label),
        zeile('Erster Besuch', w('ersterBesuch')),
        zeile('Nachricht', w('nachricht')),
      ];
  return [
    `Hallo Carina, ich möchte gern ${tattoo ? 'ein Tattoo' : 'einen Termin'} anfragen.`,
    '',
    ...zeilen.filter(Boolean),
    '',
    zeile('Name', `${w('vorname')} ${w('nachname')}`),
    zeile('Telefon', w('telefon')),
  ].filter((z) => z !== null).join('\n');
}
