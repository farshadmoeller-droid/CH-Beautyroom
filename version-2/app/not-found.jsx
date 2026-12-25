import Link from 'next/link';

export const metadata = { title: 'Seite nicht gefunden', robots: { index: false } };

export default function NichtGefunden() {
  return (
    <section className="farbflaeche leer" data-grund="hell">
      <div className="huelle zwei">
        <p className="marke">Fehler 404</p>
        <h1>Diese Seite <span>gibt es nicht.</span></h1>
        <Link href="/" className="pille pille-dunkel">Zur Startseite</Link>
      </div>
    </section>
  );
}
