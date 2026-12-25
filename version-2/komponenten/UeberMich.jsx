'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { hero, ueberMich } from '@/content/site';
import Zwei from '~/komponenten/Zwei';
import { imTakt } from '~/lib/takt';

/**
 * Text links, rechts ein Fensterbild, aus dem Carina heraustritt: Wand,
 * Rahmen und Person sind drei Ebenen mit eigenem Abstand. Drumherum die
 * Kennzahlen als Maßpfeile, wie in einer technischen Zeichnung.
 */
export default function UeberMich() {
  const raum = useRef(null);
  const koerper = useRef(null);

  useEffect(
    () => imTakt(raum.current, ({ maus, lauf, ruhig }) => {
      koerper.current.style.transform = ruhig ? 'none' : `rotateX(${lauf * 7 - maus.y * 5}deg) rotateY(${maus.x * 11 + lauf * -9}deg)`;
    }),
    [],
  );

  const mass = (i) => {
    const w = hero.kennzahlen.werte[i];
    return <><strong>{w.prefix}{w.wert}{w.suffix}</strong> {w.label}</>;
  };

  return (
    <section id="ueber-mich" className="farbflaeche ueber" data-grund="hell" aria-labelledby="ueber-titel">
      <div className="huelle ueber-raster">
        <div className="ueber-text">
          <Zwei id="ueber-titel" marke={ueberMich.label} eins="Schön, dass du da bist." zwei="Ich bin Carina." />
          {ueberMich.absaetze.map((a) => <p key={a}>{a}</p>)}
          <blockquote>{ueberMich.zitat}</blockquote>
          <dl>
            {ueberMich.merkmale.map((m) => (
              <div key={m.titel}><dt>{m.titel}</dt><dd>{m.text}</dd></div>
            ))}
          </dl>
        </div>

        <div ref={raum} className="fenster-raum">
          <div ref={koerper} className="fenster">
            <div className="fenster-wand">
              <Image src="/studio-wand.webp" alt="" fill sizes="(min-width: 1000px) 40vw, 80vw" />
            </div>
            <Image src="/carina-frei.webp" alt={ueberMich.portraitAlt} width={960} height={1760} sizes="(min-width: 1000px) 40vw, 80vw" className="fenster-carina" />
            <p className="masslinie mass-hoch"><span>{mass(0)}</span></p>
            <p className="masslinie mass-seite"><span>{mass(1)}</span></p>
            <p className="masslinie mass-breit"><span>{mass(2)}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
