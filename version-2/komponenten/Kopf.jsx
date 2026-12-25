'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { business, navigation } from '@/content/site';
import { beobachteRuhe } from '~/lib/zustand';

/**
 * Schwebende Kopfzeile ohne eigene Fläche. Welche Fassung des Logos
 * gebraucht wird, sagt der Abschnitt darunter über `data-grund`.
 */
export default function Kopf() {
  const [grund, setGrund] = useState('hell');
  const [offen, setOffen] = useState(false);
  const pfad = usePathname();

  useEffect(beobachteRuhe, []);
  useEffect(() => {
    setGrund('hell');
    const teile = document.querySelectorAll('[data-grund]');
    // Ein schmaler Streifen auf Höhe des Logos entscheidet.
    const b = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setGrund(e.target.dataset.grund)),
      { rootMargin: '-44px 0px -94% 0px' },
    );
    teile.forEach((t) => b.observe(t));
    return () => b.disconnect();
  }, [pfad]);

  useEffect(() => {
    if (!offen) return;
    const taste = (e) => e.key === 'Escape' && setOffen(false);
    const daneben = (e) => !e.target.closest('.kopf') && setOffen(false);
    document.addEventListener('keydown', taste);
    document.addEventListener('pointerdown', daneben);
    return () => {
      document.removeEventListener('keydown', taste);
      document.removeEventListener('pointerdown', daneben);
    };
  }, [offen]);

  const ziel = (href) => (pfad === '/' || href.startsWith('/') ? href : `/${href}`);

  return (
    <header className="kopf" data-auf={grund}>
      <Link href="/" className="kopf-logo" aria-label="CH Beautyroom – zur Startseite">
        <Image src={business.logoMarke} alt="" width={222} height={126} className="logo-dunkel" priority />
        <Image src={business.logoMarkeHell} alt="" width={222} height={126} className="logo-hell" priority />
      </Link>

      <nav id="menue" aria-label="Hauptnavigation" className="kopf-nav" data-offen={offen || undefined}>
        {[...navigation.slice(0, -1), { label: 'RINGANA', href: '/ringana' }, ...navigation.slice(-1)].map((n) => (
          <Link key={n.href} href={ziel(n.href)} onClick={() => setOffen(false)}>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="kopf-rechts">
        <Link href={ziel('#termin')} className="pille pille-knall">Termin anfragen</Link>
        <button type="button" className="rund kopf-menue" aria-expanded={offen} aria-controls="menue" onClick={() => setOffen((o) => !o)}>
          <span className="nur-sr">{offen ? 'Menü schließen' : 'Menü öffnen'}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {offen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>
    </header>
  );
}
