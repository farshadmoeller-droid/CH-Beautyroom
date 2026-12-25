'use client';

import { useState } from 'react';
import { kontakt } from '~/inhalte/kontakt';
import { ringana } from '~/inhalte/ringana';
import Gefaess from '~/komponenten/Gefaess';
import { kopiere } from '~/lib/kopieren';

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
  const Titel = stufe;
  const { text, ...link } = bestellweg(p);
  const [kopiert, setKopiert] = useState(null);

  return (
    <article className="produkt">
      <Gefaess form={p.form} className="produkt-bild" />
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
