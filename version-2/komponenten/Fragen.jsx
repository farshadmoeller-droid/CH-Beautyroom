import { faq } from '@/content/site';
import Zwei from '~/komponenten/Zwei';

/** `details` klappt ohne JavaScript auf und wird von der Seitensuche gefunden. */
export default function Fragen() {
  return (
    <section id="fragen" className="farbflaeche fragen" data-grund="hell" aria-labelledby="fragen-titel">
      <div className="huelle fragen-raster">
        <Zwei id="fragen-titel" marke="Gut zu wissen" eins="Häufige Fragen." zwei="Kurze Antworten." />
        <div>
          {faq.map((f) => (
            <details key={f.frage} name="fragen">
              <summary>{f.frage}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary>
              <p>{f.antwort}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
