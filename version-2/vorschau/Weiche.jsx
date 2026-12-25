'use client';

import { useEffect } from 'react';
import { useOrt, zeige } from '~/lib/ort';

const TITEL = { '/': 'CH Beautyroom Version 2', '/ringana': 'RINGANA', '/impressum': 'Impressum', '/datenschutz': 'Datenschutz' };

/** Der Abschnitt ist nach einem Seitenwechsel erst ein, zwei Bilder später da. */
function springe(id, versuche = 20) {
  const ziel = id && document.getElementById(id);
  if (ziel) return ziel.scrollIntoView();
  if (!id) return window.scrollTo({ top: 0, behavior: 'instant' });
  if (versuche) requestAnimationFrame(() => springe(id, versuche - 1));
}

/** Am Router vorbei: Der würde versuchen, die Seite vom Server zu holen. */
function merke(pfad) {
  try {
    History.prototype.pushState.call(window.history, { ...window.history.state, vorschau: pfad }, '');
  } catch {
    // Ohne Verlauf geht nur die Zurück-Taste nicht.
  }
}

/**
 * Alle Seiten in einer Datei – nur für die Vorschau (ARTEFAKT=1).
 *
 * Der Rahmen der Vorschau liefert verlässlich nur die Hauptseite aus.
 * Jeder Wechsel zu einer anderen Datei endete dort bei „not found".
 */
export default function Weiche({ seiten }) {
  const ort = useOrt();

  useEffect(() => {
    let jetzt = '/';
    const wechsle = (pfad) => {
      if (pfad === jetzt) return;
      jetzt = pfad;
      zeige(pfad);
      document.title = TITEL[pfad];
    };
    const klick = (e) => {
      const href = e.target.closest?.('a')?.getAttribute('href');
      if (!href || !/^[/#]/.test(href)) return;
      const [pfad, id] = href.split('#');
      // Nur abbrechen, nicht aufhalten: Das Menü muss sich noch schließen.
      e.preventDefault();
      const neu = pfad || jetzt;
      if (!seiten[neu]) return;
      if (neu !== jetzt) merke(neu);
      wechsle(neu);
      springe(id);
    };
    const zurueck = (e) => {
      wechsle(seiten[e.state?.vorschau] ? e.state.vorschau : '/');
      springe();
    };
    document.addEventListener('click', klick, true);
    window.addEventListener('popstate', zurueck);
    return () => {
      document.removeEventListener('click', klick, true);
      window.removeEventListener('popstate', zurueck);
    };
  }, [seiten]);

  return <div key={ort}>{seiten[ort]}</div>;
}
