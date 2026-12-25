'use client';

import { useEffect, useRef, useState } from 'react';
import BeautyForm from '@/components/booking/BeautyForm';
import TattooForm from '@/components/booking/TattooForm';
import { VORAUSWAHL_EVENT } from '@/components/booking/vorauswahl';
import { business, formular, termine } from '@/content/site';
import { kontakt } from '~/inhalte/kontakt';
import Zwei from '~/komponenten/Zwei';
import { anfrageText } from '~/lib/anfrage-text';
import { kopiere } from '~/lib/kopieren';

const REITER = [
  { id: 'beauty', label: 'Beauty-Termin', zusatz: 'Wimpern, Lifting, Pflegeberatung' },
  { id: 'tattoo', label: 'Fineline-Tattoo', zusatz: 'Motividee statt Kalender' },
];

/**
 * Formulare und Kalender sind dieselben wie in Version 1.
 *
 * Ohne E-Mail-Adresse gäbe es für sie kein Ziel. Dann wird das Absenden
 * hier abgefangen und die geprüften Angaben werden zu einem Text, den die
 * Kundin per Instagram schickt. An den Server geht dabei nichts.
 */
export default function Termin() {
  const [reiter, setReiter] = useState('beauty');
  const [vorauswahl, setVorauswahl] = useState();
  const [text, setText] = useState('');
  const [kopiert, setKopiert] = useState(null);
  const fertig = useRef(null);

  useEffect(() => {
    const h = (e) => { setText(''); setReiter(e.detail.reiter); setVorauswahl(e.detail.leistung); };
    window.addEventListener(VORAUSWAHL_EVENT, h);
    return () => window.removeEventListener(VORAUSWAHL_EVENT, h);
  }, []);

  useEffect(() => {
    if (kontakt.email) return undefined;
    const original = window.fetch;
    window.fetch = (ziel, optionen) => {
      if (ziel !== '/api/anfrage') return original(ziel, optionen);
      setKopiert(null);
      setText(anfrageText(optionen.body));
      return Promise.resolve(Response.json({ status: 'fehler', nachricht: 'Deine Anfrage ist vorbereitet, aber noch nicht verschickt.' }));
    };
    return () => { window.fetch = original; };
  }, []);

  useEffect(() => { if (text) fertig.current?.focus(); }, [text]);

  return (
    <section id="termin" className="knallflaeche termin" data-grund="knall" aria-labelledby="termin-titel">
      <div className="huelle termin-raster">
        <div className="termin-text">
          <Zwei id="termin-titel" marke="Termin anfragen" eins="Lass uns" zwei="einen Termin finden." />
          <p>{formular.hinweis}</p>
          <p>{termine.oeffnungszeitenText}. {termine.hinweis}</p>
          <p>
            {kontakt.email
              ? 'Deine Angaben gehen nur per E-Mail an mich und werden nicht in einer Datenbank gespeichert. Lieber direkt? '
              : 'Aus deinen Angaben wird eine fertige Nachricht, die du mir auf Instagram schickst. Die Seite selbst speichert nichts. Lieber direkt? '}
            {kontakt.email
              ? <a href={`mailto:${kontakt.email}`}>{kontakt.email}</a>
              : <a href={kontakt.nachricht} target="_blank" rel="noopener noreferrer">{business.instagramHandle}</a>}
          </p>
        </div>

        <div className="formular">
          {text && (
            <div className="fertig">
              <h3 ref={fertig} tabIndex={-1}>Fast geschafft.</h3>
              <p>Deine Anfrage ist noch nicht verschickt. Kopiere den Text, füge ihn in die Instagram-Nachricht ein und sende sie ab.</p>
              <textarea className="feld" readOnly rows={11} value={text} aria-label="Deine Anfrage als Text" onFocus={(e) => e.target.select()} />
              <a className="pille pille-knall" href={kontakt.nachricht} target="_blank" rel="noopener noreferrer" onClick={async () => setKopiert(await kopiere(text))}>
                Text kopieren und Instagram öffnen
              </a>
              <button type="button" className="fertig-zurueck" onClick={() => setText('')}>Angaben ändern</button>
              <p role="status">{kopiert === true ? 'Text kopiert. Im Chat einfach einfügen.' : kopiert === false ? 'Kopieren hat nicht geklappt. Markiere den Text oben und kopiere ihn selbst.' : ''}</p>
            </div>
          )}
          <div hidden={Boolean(text)}>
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
      </div>
    </section>
  );
}
