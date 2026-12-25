'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { galerie, hero } from '@/content/site';
import Leiste from '~/komponenten/Leiste';
import { imTakt } from '~/lib/takt';
import { lies } from '~/lib/zustand';

export default function Held() {
  const rahmen = useRef(null);
  const vorbild = useRef(null);
  const leinwand = useRef(null);
  const wort = useRef(null);
  const [raeumlich, setRaeumlich] = useState(false);

  useEffect(() => {
    let weg = () => {};
    let abgebrochen = false;
    (async () => {
      try {
        const { baueBuehne } = await import('~/lib/buehne');
        if (abgebrochen) return;
        const buehne = await baueBuehne({
          leinwand: leinwand.current,
          rahmen: rahmen.current,
          vorbild: vorbild.current,
          quellen: galerie,
        });
        if (abgebrochen) return buehne.weg();
        const ab = imTakt(rahmen.current, (t) => {
          buehne.zeichne(t, lies().nacht);
          // Der Name liegt am weitesten hinten und zieht am langsamsten mit.
          wort.current.style.transform = `translate3d(${t.maus.x * -14}px, ${t.ruhig ? 0 : Math.max(0, -t.rahmen.top) * 0.22}px, 0)`;
        });
        window.__buehne = buehne;
        setRaeumlich(true);
        weg = () => { ab(); buehne.weg(); };
      } catch {
        // Kein WebGL: Das Bild im Markup bleibt einfach stehen.
      }
    })();
    return () => { abgebrochen = true; weg(); };
  }, []);

  const [erstes, zweites, drittes] = hero.headline;
  return (
    <section ref={rahmen} id="hero" className="held" data-grund="hell" data-raeumlich={raeumlich || undefined} aria-labelledby="held-titel">
      <p ref={wort} className="held-wort" aria-hidden="true">Beautyroom</p>

      <Image
        ref={vorbild}
        src="/carina-frei.webp"
        alt="Carina, Inhaberin des CH Beautyroom, sitzt in hellem Blazer auf einem Hocker und lächelt"
        width={960}
        height={1760}
        priority
        sizes="(min-width: 760px) 46vw, 90vw"
        className="held-carina"
      />
      <canvas ref={leinwand} className="held-leinwand" aria-hidden="true" />

      <div className="held-text">
        <h1 id="held-titel">{erstes} {zweites} {drittes} {hero.schlusswort}</h1>
        <p>{hero.unterzeile}</p>
        <p className="held-marke">{hero.eyebrow}</p>
        <Link href="#leistungen" className="pille pille-dunkel">Leistungen ansehen</Link>
      </div>

      <div className="held-leiste"><Leiste /></div>
    </section>
  );
}
