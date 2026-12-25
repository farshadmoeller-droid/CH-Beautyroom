'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Wo bin ich? Auf der Webseite sagt das die Adresse.
 *
 * Die Vorschau besteht aus einer einzigen Datei. Dort gibt es keine
 * zweite Adresse, also merkt sie sich die gezeigte Seite selbst.
 */
let ansicht = '/';
const hoerer = new Set();
const anmelden = (h) => {
  hoerer.add(h);
  return () => hoerer.delete(h);
};

export function zeige(pfad) {
  ansicht = pfad;
  hoerer.forEach((h) => h());
}

const useAnsicht = () => useSyncExternalStore(anmelden, () => ansicht, () => '/');

export const useOrt = process.env.VORSCHAU ? useAnsicht : usePathname;
