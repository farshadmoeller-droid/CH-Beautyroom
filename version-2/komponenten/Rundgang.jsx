'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { business, galerie, galerieKategorien } from '@/content/site';
import Lightbox from '@/components/sections/Lightbox';
import { FEDER_SCHWUNG, FEDER_UI, Tempomesser, federe, projiziere } from '@/lib/feder';
import Pfeile from '~/komponenten/Pfeile';
import Zwei from '~/komponenten/Zwei';
import { imTakt } from '~/lib/takt';
import { lies } from '~/lib/zustand';

const N = galerie.length;
const SCHRITT = 360 / N;
const PAUSE_NACH_GRIFF = 4000;
const rest = (i) => ((i % N) + N) % N;

/**
 * Alle Arbeiten auf einem Ring, der sich langsam dreht.
 *
 * Greifen hält ihn an und er folgt 1:1. Beim Loslassen läuft er mit dem
 * Schwung der Hand weiter und rastet auf dem Bild ein, bei dem der Wurf
 * ausläuft. Danach steht er eine Weile still: Wer ein Bild ansieht, will
 * es nicht weglaufen sehen.
 */
export default function Rundgang() {
  const buehne = useRef(null);
  const ring = useRef(null);
  const winkel = useRef(0);
  const feder = useRef(null);
  const messer = useRef(null);
  const griff = useRef(null);
  const ruheBis = useRef(0);
  const vorn = useRef(0);
  const offenRef = useRef(false);
  const [vorne, setVorne] = useState(0);
  const [kategorie, setKategorie] = useState('alle');
  const [offen, setOffen] = useState(null);
  const [ansage, setAnsage] = useState('');
  const kategorieRef = useRef('alle');
  offenRef.current = offen !== null;
  kategorieRef.current = kategorie;

  const halte = useCallback(() => { feder.current?.stoppen(); feder.current = null; }, []);

  const dreheZu = useCallback((ziel, tempo = 0, werte = FEDER_UI) => {
    halte();
    ruheBis.current = performance.now() + PAUSE_NACH_GRIFF;
    if (lies().ruhig) { winkel.current = ziel; return; }
    feder.current = federe({
      von: winkel.current, nach: ziel, tempo, werte,
      beiBild: (w) => { winkel.current = w; },
      beiRuhe: () => { feder.current = null; ruheBis.current = performance.now() + PAUSE_NACH_GRIFF; },
    });
  }, [halte]);

  /** Auf dem kürzeren Weg zu einem Bild. */
  const zeige = useCallback((i) => {
    const jetzt = winkel.current / -SCHRITT;
    let weg = rest(i) - rest(Math.round(jetzt));
    if (weg > N / 2) weg -= N;
    if (weg < -N / 2) weg += N;
    dreheZu((Math.round(jetzt) + weg) * -SCHRITT);
  }, [dreheZu]);

  useEffect(() => {
    messer.current = new Tempomesser();
    const tafeln = [...ring.current.children];
    const schleier = tafeln.map((t) => t.querySelector('.tafel-schleier'));
    const ab = imTakt(buehne.current, ({ dt, maus, lauf, steht, ruhig }) => {
      const frei = !steht && !feder.current && !griff.current && !offenRef.current
        && kategorieRef.current === 'alle' && performance.now() > ruheBis.current;
      if (frei) winkel.current -= dt * 7;
      ring.current.style.transform =
        `translateZ(calc(var(--radius) * -1)) rotateX(${ruhig ? -4 : -5 + lauf * 10 - maus.y * 3}deg) rotateY(${winkel.current + maus.x * 5}deg)`;
      tafeln.forEach((t, i) => {
        const a = ((i * SCHRITT + winkel.current) * Math.PI) / 180;
        const nah = Math.cos(a) * 0.5 + 0.5;
        const passt = kategorieRef.current === 'alle' || galerie[i].kategorie === kategorieRef.current;
        schleier[i].style.opacity = String(Math.max((1 - nah) * 0.75, passt ? 0 : 0.72));
      });
      const neu = rest(Math.round(winkel.current / -SCHRITT));
      if (neu !== vorn.current) { vorn.current = neu; setVorne(neu); }
    });
    return () => { ab(); halte(); };
  }, [halte]);

  // `--r` käme als unausgerechnete Formel zurück; die Tafelbreite ist eine echte Zahl.
  const gradJePixel = () => 180 / (Math.PI * 1.93 * parseFloat(getComputedStyle(ring.current).getPropertyValue('--w')));

  const ab = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    halte();
    messer.current.leeren();
    griff.current = { x: e.clientX, von: winkel.current, zieht: false, k: gradJePixel(), id: e.pointerId };
  };
  const zug = (e) => {
    const g = griff.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.zieht) {
      if (Math.abs(dx) < 8) return;
      g.zieht = true;
      g.x = e.clientX;
      buehne.current.setPointerCapture(e.pointerId);
      return;
    }
    winkel.current = g.von + dx * g.k;
    messer.current.nimm(winkel.current);
  };
  const auf = () => {
    const g = griff.current;
    griff.current = null;
    ruheBis.current = performance.now() + PAUSE_NACH_GRIFF;
    if (!g?.zieht) return;
    const tempo = messer.current.tempo();
    const ziel = winkel.current + projiziere(tempo, 0.9965);
    dreheZu(Math.round(ziel / SCHRITT) * SCHRITT, tempo, FEDER_SCHWUNG);
    // Der Klick, der auf den Zug folgt, ist keiner.
    const schlucken = (k) => { k.stopPropagation(); k.preventDefault(); };
    window.addEventListener('click', schlucken, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', schlucken, { capture: true }), 60);
  };
  const abbruch = () => {
    const zog = griff.current?.zieht;
    griff.current = null;
    if (zog) dreheZu(Math.round(winkel.current / SCHRITT) * SCHRITT);
  };

  /** Vorgelesen wird nur, was jemand selbst ausgelöst hat – nicht das Drehen von allein. */
  const blaettere = (r) => {
    const i = rest(vorn.current + r);
    zeige(i);
    setAnsage(`Arbeit ${i + 1} von ${N}: ${galerie[i].alt}`);
  };

  const waehle = (id) => {
    setKategorie(id);
    if (id !== 'alle') zeige(galerie.findIndex((b) => b.kategorie === id));
  };

  return (
    <section id="galerie" className="schwarz rundgang" data-grund="dunkel" aria-labelledby="galerie-titel">
      <div
        ref={buehne}
        className="rundgang-buehne"
        onPointerDown={ab}
        onPointerMove={zug}
        onPointerUp={auf}
        onPointerCancel={abbruch}
        onFocus={() => { ruheBis.current = Infinity; }}
        onBlur={() => { ruheBis.current = performance.now() + PAUSE_NACH_GRIFF; }}
      >
        <Zwei id="galerie-titel" className="rundgang-titel" marke="Galerie" eins="Arbeiten aus dem Studio." zwei="Zum Drehen und Antippen." />
        <ul ref={ring} className="ring" style={{ '--n': N }}>
          {galerie.map((b, i) => (
            <li key={b.src} className="tafel" style={{ '--i': i }}>
              <button
                type="button"
                className={`tafel-bild tafel-${b.format}`}
                tabIndex={i === vorne ? 0 : -1}
                onClick={() => (i === vorn.current ? setOffen(i) : zeige(i))}
              >
                <Image src={b.src} alt={b.alt} fill sizes="320px" draggable={false} />
                {b.vorher && <span className="tafel-zusatz">Vorher / Nachher</span>}
                <span className="tafel-schleier" aria-hidden="true" />
              </button>
              <span className={`tafel-rueck tafel-${b.format}`} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={business.logoMarke} alt="" width="111" height="63" draggable={false} />
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rundgang-leiste">
        <div className="glas glas-hell" role="group" aria-label="Galerie nach Leistung filtern">
          {galerieKategorien.map((k) => (
            <button key={k.id} type="button" className="reiter" aria-pressed={kategorie === k.id} onClick={() => waehle(k.id)}>{k.label}</button>
          ))}
        </div>
        <div className="rundgang-unten">
          <p className="glas glas-hell punkte" aria-hidden="true">
            {galerie.map((b, i) => <span key={b.src} data-an={i === vorne || undefined} />)}
          </p>
          <Pfeile was="Arbeit" zurueck={() => blaettere(-1)} weiter={() => blaettere(1)} />
        </div>
        <p className="nur-sr" aria-live="polite">{ansage}</p>
      </div>

      <Lightbox bilder={galerie} index={offen} schliessen={() => setOffen(null)} wechseln={(i) => { setOffen(i); zeige(i); }} />
    </section>
  );
}
