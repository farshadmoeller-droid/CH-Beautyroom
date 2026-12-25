'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { business, galerie, navigation } from '@/content/site';
import { kontakt } from '~/inhalte/kontakt';
import { imTakt } from '~/lib/takt';

/** Freie Plätze im Raum: Ort in Prozent, Tiefe in Pixeln, Drehung in Grad. */
const PLAETZE = [
  { i: 1, x: 52, y: 6, z: 60, dreh: -8, b: 15 },
  { i: 2, x: 70, y: 22, z: 170, dreh: 7, b: 17 },
  { i: 7, x: 88, y: 5, z: -120, dreh: 5, b: 13 },
  { i: 5, x: 41, y: 38, z: -160, dreh: 9, b: 13 },
  { i: 4, x: 58, y: 45, z: 20, dreh: -5, b: 13 },
  { i: 8, x: 87, y: 44, z: -20, dreh: -9, b: 14 },
];

export default function Schluss() {
  const raum = useRef(null);
  const wolke = useRef(null);

  useEffect(() => {
    const teile = [...wolke.current.children];
    return imTakt(raum.current, ({ zeit, maus, lauf, steht, ruhig }) => {
      wolke.current.style.transform = ruhig ? 'none' : `rotateY(${maus.x * 9}deg) rotateX(${maus.y * -6}deg)`;
      teile.forEach((t, k) => {
        const p = PLAETZE[k];
        const s = steht ? 0 : Math.sin(zeit * 0.55 + k * 1.7);
        const tief = ruhig ? 0 : lauf * (p.z + 220) * -0.45;
        t.style.transform = `translate3d(0, ${s * 9 + tief}px, ${p.z}px) rotateZ(${p.dreh + s * 1.5}deg) rotateY(${s * 7}deg)`;
      });
    });
  }, []);

  return (
    <footer ref={raum} className="schluss" data-grund="dunkel">
      <div ref={wolke} className="wolke" aria-hidden="true">
        {PLAETZE.map((p) => (
          <span key={p.i} style={{ left: `${p.x}%`, top: `${p.y}%`, '--b': p.b, aspectRatio: { hoch: '3/4', quer: '4/3', quadrat: '1' }[galerie[p.i].format] }}>
            <Image src={galerie[p.i].src} alt="" fill sizes="260px" />
          </span>
        ))}
      </div>

      <div className="huelle schluss-inhalt">
        <Image src={business.logoHell} alt={`${business.name} – Logo`} width={222} height={208} className="schluss-logo" />
        <p>Homestudio in {business.plz} {business.ort}, {business.gemeinde}. {business.kurzsatz}</p>
        <p className="schluss-pillen">
          <a className="pille pille-weiss" href={business.instagramUrl} target="_blank" rel="noopener noreferrer">{business.instagramHandle}</a>
          {kontakt.email && <a className="pille pille-weiss" href={`mailto:${kontakt.email}`}>{kontakt.email}</a>}
          {kontakt.telefon && <a className="pille pille-weiss" href={`tel:${kontakt.telefon.replace(/\s/g, '')}`}>{kontakt.telefon}</a>}
        </p>
        <nav aria-label="Fußzeile">
          {navigation.map((n) => <Link key={n.href} href={`/${n.href}`}>{n.label}</Link>)}
          <Link href="/ringana">RINGANA</Link>
          <Link href="/impressum">Impressum</Link>
          <Link href="/datenschutz">Datenschutz</Link>
        </nav>
        <p className="schluss-klein">© {new Date().getFullYear()} {business.name} · Kein Einwilligungsbanner, weil keine fremden Dienste geladen werden</p>
      </div>
      <p className="schluss-wort" aria-hidden="true">endlich perfekt.</p>
    </footer>
  );
}
