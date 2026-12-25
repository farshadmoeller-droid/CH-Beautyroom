'use client';

import { useEffect, useState } from 'react';
import BeautyForm from '@/components/booking/BeautyForm';
import TattooForm from '@/components/booking/TattooForm';
import { VORAUSWAHL_EVENT } from '@/components/booking/vorauswahl';
import { business, formular, termine } from '@/content/site';
import Zwei from '~/komponenten/Zwei';

const REITER = [
  { id: 'beauty', label: 'Beauty-Termin', zusatz: 'Wimpern, Lash- und Brow Lifting' },
  { id: 'tattoo', label: 'Fineline-Tattoo', zusatz: 'Motividee statt Kalender' },
];

/** Formulare, Kalender und Versand sind dieselben wie in Version 1. */
export default function Termin() {
  const [reiter, setReiter] = useState('beauty');
  const [vorauswahl, setVorauswahl] = useState();

  useEffect(() => {
    const h = (e) => { setReiter(e.detail.reiter); setVorauswahl(e.detail.leistung); };
    window.addEventListener(VORAUSWAHL_EVENT, h);
    return () => window.removeEventListener(VORAUSWAHL_EVENT, h);
  }, []);

  return (
    <section id="termin" className="knallflaeche termin" data-grund="knall" aria-labelledby="termin-titel">
      <div className="huelle termin-raster">
        <div className="termin-text">
          <Zwei id="termin-titel" marke="Termin anfragen" eins="Lass uns" zwei="einen Termin finden." />
          <p>{formular.hinweis}</p>
          <p>{termine.oeffnungszeitenText}. {termine.hinweis}</p>
          <p>
            Deine Angaben gehen nur per E-Mail an mich und werden nicht in einer Datenbank gespeichert.
            Lieber direkt? <a href={`mailto:${business.email}`}>{business.email}</a>
          </p>
        </div>

        <div className="formular">
          <div role="tablist" aria-label="Art der Anfrage" className="formular-reiter">
            {REITER.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                id={`reiter-${r.id}`}
                aria-selected={reiter === r.id}
                aria-controls="formular-flaeche"
                onClick={() => setReiter(r.id)}
              >
                {r.label}<span>{r.zusatz}</span>
              </button>
            ))}
          </div>
          <div role="tabpanel" id="formular-flaeche" aria-labelledby={`reiter-${reiter}`}>
            {reiter === 'beauty' ? <BeautyForm vorauswahl={vorauswahl} /> : <TattooForm />}
          </div>
        </div>
      </div>
    </section>
  );
}
