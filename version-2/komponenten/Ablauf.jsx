'use client';

import { useEffect, useRef } from 'react';
import { ablauf } from '@/content/site';
import Zwei from '~/komponenten/Zwei';
import { imTakt } from '~/lib/takt';

const SCHICHTEN = 14;

/**
 * Drei umrandete Karten mit räumlichen Ziffern.
 *
 * Fotos von Beratung und Pflege gibt es nicht, und gestellte wären
 * unehrlich. Körper bekommt deshalb die Ziffer: vierzehn Schichten
 * hintereinander, die vorderste hell, die übrigen als Flanke.
 */
export default function Ablauf() {
  const reihe = useRef(null);

  useEffect(() => {
    const ziffern = [...reihe.current.querySelectorAll('.ziffer')];
    return imTakt(reihe.current, ({ maus, lauf, zeit, steht, ruhig }) => {
      ziffern.forEach((z, i) => {
        const y = ruhig ? -24 : -22 + lauf * 46 + maus.x * 16 + (steht ? 0 : Math.sin(zeit * 0.7 + i * 1.1) * 7);
        const x = ruhig ? 8 : 9 - maus.y * 9;
        z.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
      });
    });
  }, []);

  return (
    <section id="ablauf" className="farbflaeche ablauf" data-grund="hell" aria-labelledby="ablauf-titel">
      <Zwei id="ablauf-titel" className="mittig" marke={ablauf.label} eins="Drei Schritte," zwei="kein Durchlauf." />
      <ol ref={reihe} className="huelle schritte">
        {ablauf.schritte.map((s) => (
          <li key={s.nummer} className="schritt">
            <span className="ziffer-raum" aria-hidden="true">
              <span className="ziffer">
                {Array.from({ length: SCHICHTEN }, (_, i) => (
                  <span key={i} style={{ '--s': i }} data-vorn={i === SCHICHTEN - 1 || undefined}>{Number(s.nummer)}</span>
                ))}
              </span>
            </span>
            <div className="schritt-text">
              <h3>{s.titel}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
