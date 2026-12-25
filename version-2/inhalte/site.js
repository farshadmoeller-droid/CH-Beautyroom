/**
 * Abweichungen von Version 1.
 *
 * Alles kommt aus ../../content/site.ts. Was hier noch einmal steht, gilt
 * nur in Version 2 – auch in den mitbenutzten Formularen, denn
 * next.config.mjs leitet deren Import hierher um.
 */
import * as v1 from '../../content/site';

export * from '../../content/site';

export const business = { ...v1.business, kurzsatz: 'Termine nach Vereinbarung, immer vormittags.' };

export const hero = { ...v1.hero, unterzeile: 'Homestudio in Ramsloh. Immer eine Kundin, immer vormittags.' };

export const seo = { ...v1.seo, beschreibung: v1.seo.beschreibung.replace('Nur für Frauen, Termine', 'Termine') };

export const leistungen = [
  ...v1.leistungen.map((l) => (l.id === 'fineline-tattoo' ? { ...l, kurz: 'Feine Einzelnadel-Arbeiten' } : l)),
  {
    id: 'ringana-beratung',
    titel: 'Beratung zur RINGANA Pflege',
    kurz: 'Welche Pflege zu deiner Haut passt',
    text: 'Wir schauen uns in Ruhe an, was deine Haut braucht und was du zuhause schon benutzt. Daraus stelle ich dir eine Pflege von RINGANA zusammen, die zu dir und deinem Alltag passt.',
    details: [
      'Gespräch über deine Haut und deine Gewohnheiten',
      'Reinigung, Pflege und Sonnenschutz aufeinander abgestimmt',
      'Auch passend zu Wimpern, Lifting oder frischem Tattoo',
      'Probiersets, wenn du erst testen möchtest',
    ],
    /** Kein Foto vorhanden: Statt eines Bildes stehen hier die 3D-Gefäße. */
    gefaess: 'gruppe',
    imFormular: true,
    mehr: { href: '/ringana', label: 'Produkte ansehen' },
  },
];
