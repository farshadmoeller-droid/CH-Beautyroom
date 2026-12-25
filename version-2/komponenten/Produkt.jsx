'use client';

import { useEffect, useRef } from 'react';
import { business } from '@/content/site';
import { ringana } from '~/inhalte/ringana';
import { imTakt } from '~/lib/takt';
import { useStand } from '~/lib/zustand';

/** Direkt zum Produkt in Carinas Shop – oder, solange der fehlt, per E-Mail an sie. */
export function bestellweg(p) {
  if (ringana.partnerShop) {
    return { href: `${ringana.partnerShop.replace(/\/+$/, '')}/produkt/${p.slug}/?lang=de&market=DE`, target: '_blank', rel: 'noopener noreferrer' };
  }
  const betreff = encodeURIComponent(`RINGANA-Bestellung: ${p.name}`);
  const text = encodeURIComponent(`Hallo Carina,\n\nich möchte gern bestellen:\n${p.name}${p.menge ? ` (${p.menge})` : ''}\nAnzahl: 1\n\nMein Name:\nTelefon:\n`);
  return { href: `mailto:${business.email}?subject=${betreff}&body=${text}` };
}

export default function Produkt({ produkt: p, stufe = 'h3' }) {
  const flaeche = useRef(null);
  const { farbe } = useStand();
  const Titel = stufe;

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
        // Jedes Gefäß neigt sich zum Zeiger hin und kippt beim Scrollen mit.
        const mx = ruhig ? 0 : maus.x - ((rahmen.left + rahmen.width / 2) / window.innerWidth) * 2 + 1;
        const x = ruhig ? 0.12 : 0.1 + lauf * 0.42 + maus.y * 0.14;
        const y = -0.45 + mx * 0.5 + (ruhig ? 0 : lauf * 1.1);
        const z = -0.09 - mx * 0.1;
        // Steht alles still, wird auch nichts neu gezeichnet.
        const knall = getComputedStyle(document.documentElement).getPropertyValue('--knall').trim();
        const neu = `${x.toFixed(3)}${y.toFixed(3)}${z.toFixed(3)}${knall}`;
        if (neu === alt) return;
        alt = neu;
        werk.faerbe(knall);
        werk.male(stift, p.form, x, y, z);
      });
    })();
    return () => { weg = true; ab(); };
  }, [p.form, farbe]);

  return (
    <article className="produkt">
      <canvas ref={flaeche} className="produkt-bild" aria-hidden="true" />
      <div className="produkt-text">
        <Titel>{p.name}</Titel>
        <p>{p.art}{p.menge ? ` · ${p.menge}` : ''}</p>
        <a {...bestellweg(p)} className="pille pille-weiss">
          Bestellen<span className="nur-sr">: {p.name}{ringana.partnerShop ? ', öffnet den Shop in einem neuen Fenster' : ', öffnet eine E-Mail'}</span>
        </a>
      </div>
    </article>
  );
}
