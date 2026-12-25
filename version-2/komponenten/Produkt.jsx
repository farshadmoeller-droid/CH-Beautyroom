'use client';

import { useEffect, useRef, useState } from 'react';
import { kontakt } from '~/inhalte/kontakt';
import { ringana } from '~/inhalte/ringana';
import { kopiere } from '~/lib/kopieren';
import { imTakt } from '~/lib/takt';
import { useStand } from '~/lib/zustand';

/** Am besten direkt in Carinas Shop. Solange der Link fehlt: E-Mail, und ohne E-Mail Instagram. */
export function bestellweg(p) {
  if (ringana.partnerShop) {
    return { href: `${ringana.partnerShop.replace(/\/+$/, '')}/produkt/${p.slug}/?lang=de&market=DE`, target: '_blank', rel: 'noopener noreferrer' };
  }
  const text = `Hallo Carina, ich möchte gern von RINGANA bestellen:\n${p.name}${p.menge ? ` (${p.menge})` : ''}\nAnzahl: 1\n\nMein Name: `;
  if (kontakt.email) {
    return { href: `mailto:${kontakt.email}?subject=${encodeURIComponent(`RINGANA-Bestellung: ${p.name}`)}&body=${encodeURIComponent(text)}` };
  }
  return { href: kontakt.nachricht, target: '_blank', rel: 'noopener noreferrer', text };
}

export default function Produkt({ produkt: p, stufe = 'h3' }) {
  const flaeche = useRef(null);
  const { farbe } = useStand();
  const Titel = stufe;
  const { text, ...link } = bestellweg(p);
  const [kopiert, setKopiert] = useState(null);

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
        <a {...link} className="pille pille-weiss" onClick={text ? async () => setKopiert(await kopiere(text)) : undefined}>
          Bestellen<span className="nur-sr">: {p.name}{link.target ? ', öffnet ein neues Fenster' : ', öffnet eine E-Mail'}</span>
        </a>
        {text && <p className="kopiert" role="status">{kopiert === null ? '' : kopiert ? 'Text kopiert. Im Chat einfach einfügen.' : 'Schreib mir im Chat einfach den Produktnamen.'}</p>}
      </div>
    </article>
  );
}
