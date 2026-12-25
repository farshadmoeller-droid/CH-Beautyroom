'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { leistungen } from '@/content/site';
import { sendeVorauswahl } from '@/components/booking/vorauswahl';
import Gefaess from '~/komponenten/Gefaess';
import Pfeile from '~/komponenten/Pfeile';
import Zwei from '~/komponenten/Zwei';
import { imTakt } from '~/lib/takt';

const ANZAHL = { 3: 'Drei', 4: 'Vier', 5: 'Fünf', 6: 'Sechs' };

/**
 * Schwarze Bilderschiene. Gescrollt wird nativ – mit Wischen, Trackpad
 * oder Pfeilen. Räumlich wird sie durch den Ort: Jede Karte dreht sich zur
 * Fenstermitte hin, als läge die Schiene auf der Innenseite eines Bogens.
 */
export default function Leistungen() {
  const schiene = useRef(null);
  const [rand, setRand] = useState({ anfang: true, ende: false });

  useEffect(() => {
    const s = schiene.current;
    const karten = [...s.querySelectorAll('.karte-bild')];
    const bilder = karten.map((k) => k.firstElementChild);
    let orte = [];
    const messen = () => {
      orte = karten.map((k) => k.parentElement.offsetLeft + k.offsetWidth / 2);
    };
    messen();
    const groesse = new ResizeObserver(messen);
    groesse.observe(s);
    const beiScroll = () => setRand({ anfang: s.scrollLeft < 8, ende: s.scrollLeft > s.scrollWidth - s.clientWidth - 8 });
    beiScroll();
    s.addEventListener('scroll', beiScroll, { passive: true });
    const ab = imTakt(s, ({ maus, lauf, ruhig }) => {
      const breite = s.clientWidth;
      karten.forEach((k, i) => {
        const ort = Math.max(-1, Math.min(1, (orte[i] - s.scrollLeft - breite / 2) / (breite / 2)));
        const dreh = ruhig ? 0 : ort * -17 + maus.x * 5;
        const kipp = ruhig ? 0 : lauf * -9 - maus.y * 4;
        k.style.transform = `translateZ(${ruhig ? 0 : -Math.abs(ort) * 60}px) rotateX(${kipp}deg) rotateY(${dreh}deg)`;
        bilder[i].style.transform = ruhig ? 'none' : `scale(1.14) translate3d(${ort * 4.5}%, ${lauf * -4}%, 0)`;
      });
    });
    return () => { ab(); groesse.disconnect(); s.removeEventListener('scroll', beiScroll); };
  }, []);

  const schiebe = (r) => schiene.current.scrollBy({ left: r * schiene.current.clientWidth * 0.55, behavior: 'smooth' });

  return (
    <section id="leistungen" className="schwarz leistungen" data-grund="dunkel" aria-labelledby="leistungen-titel">
      <div className="huelle kopfzeile">
        <Zwei id="leistungen-titel" marke="Leistungen" eins="Was ich für dich mache." zwei={`${ANZAHL[leistungen.length] ?? leistungen.length} Leistungen, immer nur eine Kundin.`} />
        <Pfeile was="Leistung" zurueck={() => schiebe(-1)} weiter={() => schiebe(1)} amAnfang={rand.anfang} amEnde={rand.ende} />
      </div>
      <div ref={schiene} className="schiene" tabIndex={0} role="group" aria-label="Leistungen, waagerecht scrollbar">
        {leistungen.map((l) => (
          <article key={l.id} id={l.id} className="karte">
            <div className="karte-bild">
              {l.gefaess
                ? <div className="karte-gefaess"><Gefaess form={l.gefaess} /></div>
                : <Image src={l.bild} alt={l.alt} fill sizes="(min-width: 760px) 620px, 84vw" draggable={false} />}
            </div>
            <h3>{l.titel}</h3>
            <p className="karte-kurz">{l.kurz}</p>
            <p>{l.text}</p>
            <ul>{l.details.map((d) => <li key={d}>{d}</li>)}</ul>
            <Link
              href="#termin"
              className="pille pille-knall"
              onClick={() => sendeVorauswahl(l.ueberTattooFormular ? { reiter: 'tattoo' } : { reiter: 'beauty', leistung: l.id })}
            >
              {l.ueberTattooFormular ? 'Tattoo anfragen' : 'Termin anfragen'}
              <span className="nur-sr">: {l.titel}</span>
            </Link>
            {l.mehr && <Link href={l.mehr.href} className="karte-mehr">{l.mehr.label}</Link>}
          </article>
        ))}
      </div>
    </section>
  );
}
