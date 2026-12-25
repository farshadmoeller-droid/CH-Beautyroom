import { business } from '@/content/site';
import { ringana } from '~/inhalte/ringana';
import Bestellweg from '~/komponenten/Bestellweg';
import Sortiment from '~/komponenten/Sortiment';

export const dynamic = 'force-static';

export const metadata = {
  title: 'RINGANA bestellen in Ramsloh',
  description: `RINGANA Frischekosmetik über ${business.name} in ${business.plz} ${business.ort} finden und bestellen: Gesicht, Körper, Haare, Lippen, Sets und Proben.`,
  alternates: { canonical: '/ringana' },
};

export default function RinganaSeite() {
  return (
    <section className="farbflaeche pflege pflege-seite" data-grund="hell">
      <div className="huelle">
        <div className="zwei">
          <p className="marke">{ringana.marke}</p>
          <h1>{ringana.titel} <span>{ringana.zusatz}</span></h1>
        </div>
        <p className="pflege-text">{ringana.text}</p>
        <p className="hinweis">{ringana.hinweisWimpern}</p>
        <Sortiment />
        <Bestellweg />
      </div>
    </section>
  );
}
