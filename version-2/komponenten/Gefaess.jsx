'use client';

import { useEffect, useRef } from 'react';
import { imTakt } from '~/lib/takt';

/** Ein 3D-Gefäß, das sich zum Zeiger neigt und beim Scrollen mitkippt. */
export default function Gefaess({ form, className }) {
  const flaeche = useRef(null);

  useEffect(() => {
    const leinwand = flaeche.current;
    let ab = () => {};
    let weg = false;
    (async () => {
      const { holeWerk } = await import('~/lib/gefaesse');
      const werk = holeWerk();
      if (weg || !werk) return;
      leinwand.width = werk.groesse;
      leinwand.height = werk.groesse;
      const stift = leinwand.getContext('2d');
      let alt = '';
      ab = imTakt(leinwand, ({ maus, lauf, rahmen, ruhig }) => {
        const mx = ruhig ? 0 : maus.x - ((rahmen.left + rahmen.width / 2) / window.innerWidth) * 2 + 1;
        const x = ruhig ? 0.12 : 0.1 + lauf * 0.42 + maus.y * 0.14;
        const y = form === 'gruppe' ? mx * 0.35 + (ruhig ? 0 : lauf * 0.6) : -0.45 + mx * 0.5 + (ruhig ? 0 : lauf * 1.1);
        const z = form === 'gruppe' ? 0 : -0.09 - mx * 0.1;
        // Steht alles still, wird auch nichts neu gezeichnet.
        const knall = getComputedStyle(document.documentElement).getPropertyValue('--knall').trim();
        const neu = `${x.toFixed(3)}${y.toFixed(3)}${z.toFixed(3)}${knall}`;
        if (neu === alt) return;
        alt = neu;
        werk.faerbe(knall);
        werk.male(stift, form, x, y, z);
      });
    })();
    return () => { weg = true; ab(); };
  }, [form]);

  return <canvas ref={flaeche} className={className} aria-hidden="true" />;
}
