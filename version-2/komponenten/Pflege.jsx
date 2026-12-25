import Link from 'next/link';
import { produkte, ringana } from '~/inhalte/ringana';
import Bestellweg from '~/komponenten/Bestellweg';
import Produkt from '~/komponenten/Produkt';
import Zwei from '~/komponenten/Zwei';

/** Auswahl auf der Startseite. Das ganze Sortiment steht unter /ringana. */
export default function Pflege() {
  const auswahl = ringana.startseite.map((s) => produkte.find((p) => p.slug === s)).filter(Boolean);
  return (
    <section id="ringana" className="farbflaeche pflege" data-grund="hell" aria-labelledby="pflege-titel">
      <div className="huelle">
        <Zwei id="pflege-titel" marke={ringana.marke} eins={ringana.titel} zwei={ringana.zusatz} />
        <p className="pflege-text">{ringana.text}</p>
        <div className="produkte">
          {auswahl.map((p) => <Produkt key={p.slug} produkt={p} />)}
        </div>
        <Link href="/ringana" className="pille pille-dunkel">Alle {produkte.length} Produkte ansehen</Link>
        <Bestellweg />
      </div>
    </section>
  );
}
