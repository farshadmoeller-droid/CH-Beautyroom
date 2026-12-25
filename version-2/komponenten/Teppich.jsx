'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { business, instagram, statement } from '@/content/site';
import { imTakt } from '~/lib/takt';

const { bilder } = instagram;
/** Zwei gegenläufige Reihen, jede doppelt – so schließt die Schleife ohne Naht. */
const REIHEN = [bilder, [...bilder.slice(3), ...bilder.slice(0, 3)]];

export default function Teppich() {
  const raum = useRef(null);
  const boden = useRef(null);

  useEffect(() => {
    const reihen = [...boden.current.children];
    let ort = 0, alt = window.scrollY;
    return imTakt(raum.current, ({ dt, maus, lauf, steht, ruhig }) => {
      const gescrollt = window.scrollY - alt;
      alt = window.scrollY;
      if (!steht) ort += dt * 1.5;
      if (!ruhig) ort += Math.abs(gescrollt) * 0.006;
      const p = ort % 50;
      reihen[0].style.transform = `translate3d(${-p}%, 0, 0)`;
      reihen[1].style.transform = `translate3d(${p - 50}%, 0, 0)`;
      boden.current.style.transform = `rotateX(${46 - lauf * 10 - maus.y * 3}deg) rotateZ(${-13 + maus.x * 2.5}deg)`;
    });
  }, []);

  return (
    <section className="hellflaeche teppich" data-grund="hell" aria-labelledby="aussage-titel">
      <div className="huelle">
        <p className="marke">{statement.label}</p>
        <p id="aussage-titel" className="aussage">
          {statement.teile.map((t, i) => {
            if (t.art === 'bild') return <span key={t.src} className="aussage-bild"><Image src={t.src} alt="" width={260} height={130} /></span>;
            return t.art === 'kursiv' ? <em key={i}>{t.inhalt} </em> : <span key={i}>{t.inhalt} </span>;
          })}
        </p>
      </div>

      <div ref={raum} className="boden-raum" aria-hidden="true">
        <div ref={boden} className="boden">
          {REIHEN.map((r, i) => (
            <div key={i} className="boden-reihe">
              {[...r, ...r].map((b, j) => (
                <span key={j} className="boden-bild"><Image src={b.src} alt="" fill sizes="280px" /></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="huelle insta">
        <div>
          <h2>{instagram.titel}</h2>
          <p>{instagram.text}</p>
        </div>
        <a href={business.instagramUrl} target="_blank" rel="noopener noreferrer" className="pille pille-dunkel">{business.instagramHandle}</a>
      </div>
    </section>
  );
}
