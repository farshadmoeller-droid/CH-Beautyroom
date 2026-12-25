'use client';

import { useSyncExternalStore } from 'react';

/** Farbe, Tageszeit und Pause gelten für die ganze Seite – ein Speicher für alle. */
export const FARBEN = [
  { id: 'rose', name: 'Roségold', punkt: '#e0ad98' },
  { id: 'sand', name: 'Sand', punkt: '#e6cba6' },
  { id: 'salbei', name: 'Salbei', punkt: '#b3bda3' },
  { id: 'mauve', name: 'Mauve', punkt: '#c8a9b7' },
];

let stand = { farbe: 'rose', nacht: false, pause: false, ruhig: false };
const hoerer = new Set();

export const lies = () => stand;

export function setze(teil) {
  stand = { ...stand, ...teil };
  const wurzel = document.documentElement;
  wurzel.dataset.farbe = stand.farbe;
  wurzel.dataset.zeit = stand.nacht ? 'nacht' : 'tag';
  hoerer.forEach((h) => h());
}

const anmelden = (h) => {
  hoerer.add(h);
  return () => hoerer.delete(h);
};
const vomServer = { farbe: 'rose', nacht: false, pause: false, ruhig: false };

export const useStand = () => useSyncExternalStore(anmelden, lies, () => vomServer);

/** „Bewegung reduzieren" aus den Systemeinstellungen übernehmen. */
export function beobachteRuhe() {
  const abfrage = window.matchMedia('(prefers-reduced-motion: reduce)');
  const uebernehmen = () => setze({ ruhig: abfrage.matches });
  uebernehmen();
  abfrage.addEventListener('change', uebernehmen);
  return () => abfrage.removeEventListener('change', uebernehmen);
}
