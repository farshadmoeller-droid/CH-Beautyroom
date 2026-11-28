'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import Logo from '@/components/layout/Logo';
import { useBlatt } from '@/lib/use-blatt';
import { business, navigation } from '@/content/site';

/**
 * Kopfzeile.
 *
 * Über dem Hero durchsichtig, danach als Glasfläche. Ob darunter ein Hero
 * liegt, entscheidet das Vorhandensein der Sektion – nicht der Pfad. So
 * stimmt es auch, wenn die Seite in einer Vorschau unter einem Unterpfad
 * liegt. Der Startwert kommt aus dem Pfad, damit die vom Server
 * gelieferte Fassung schon richtig ist und nichts aufblitzt.
 *
 * Die Schublade steht absichtlich NEBEN der Kopfzeile, nicht darin.
 *
 * Darin lag sie vorher, und sie war dadurch kaputt: `.glas` bringt einen
 * `backdrop-filter` mit, und der macht aus der Kopfzeile einen
 * Bezugsrahmen für alles, was `position: fixed` ist. Das `inset: 0` der
 * Schublade bezog sich damit nicht mehr auf das Fenster, sondern auf die
 * 76 Pixel hohe Leiste. Gemessen: 76 Pixel hoch statt 844. Die
 * Menüpunkte standen also ohne Fläche über dem Foto.
 *
 * Sichtbar wurde es erst beim Öffnen, weil die Kopfzeile über dem Hero
 * durchsichtig ist und das Glas – und damit der Bezugsrahmen – genau in
 * dem Moment entsteht, in dem das Menü aufgeht.
 *
 * Das Menü auf dem Telefon fährt von unten herein und verlässt die Seite
 * auf demselben Weg – und man darf es anfassen: am Balken greifen, dem
 * Finger folgen lassen, nach unten wegwischen. Die Geste steckt in
 * `useBlatt`; dort steht auch, warum nur der Balken greift und nicht die
 * ganze Fläche.
 */
export default function Header() {
  const [gescrollt, setGescrollt] = useState(false);
  const [offen, setOffen] = useState(false);
  const pfad = usePathname();
  const [hatHero, setHatHero] = useState(() => pfad === '/');
  const vorherFokus = useRef<HTMLElement | null>(null);

  const ueberHero = hatHero && !gescrollt && !offen;
  const schliessen = useCallback(() => setOffen(false), []);
  const blatt = useBlatt({ offen, schliessen });

  useEffect(() => {
    const beiScroll = () => setGescrollt(window.scrollY > 40);
    beiScroll();
    window.addEventListener('scroll', beiScroll, { passive: true });
    return () => window.removeEventListener('scroll', beiScroll);
  }, []);

  useEffect(() => setOffen(false), [pfad]);
  useEffect(() => setHatHero(document.getElementById('hero') !== null), [pfad]);

  // Scrollsperre, Fokus-Falle und Escape, solange das Menü offen ist.
  useEffect(() => {
    if (!offen) return;
    const behaelter = blatt.ref.current;
    if (!behaelter) return;

    vorherFokus.current = document.activeElement as HTMLElement | null;
    const vorherOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ziele = () => Array.from(behaelter.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
    ziele()[0]?.focus({ preventScroll: true });

    const beiTaste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return schliessen();
      if (e.key !== 'Tab') return;
      const liste = ziele();
      if (liste.length === 0) return;
      const erstes = liste[0]!;
      const letztes = liste[liste.length - 1]!;
      if (e.shiftKey && document.activeElement === erstes) {
        e.preventDefault();
        letztes.focus();
      } else if (!e.shiftKey && document.activeElement === letztes) {
        e.preventDefault();
        erstes.focus();
      }
    };

    document.addEventListener('keydown', beiTaste);
    return () => {
      document.removeEventListener('keydown', beiTaste);
      document.body.style.overflow = vorherOverflow;
      vorherFokus.current?.focus?.({ preventScroll: true });
    };
  }, [offen, schliessen, blatt.ref]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 ${ueberHero ? 'bg-transparent' : 'glas'}`}
        style={{
          height: 'var(--kopf-hoehe)',
          transition: 'background-color var(--dauer-flaeche) var(--ease-out)',
        }}
      >
        {/* Nur über dem Foto: schmaler Verlauf, damit die Wortmarke trägt. */}
        <div
          aria-hidden="true"
          className="kopf-schutz pointer-events-none absolute inset-x-0 top-0 h-[150%]"
          style={{
            opacity: ueberHero ? 1 : 0,
            transition: 'opacity var(--dauer-flaeche) var(--ease-out)',
          }}
        />

        <div className="huelle relative flex h-full items-center justify-between gap-4">
          <Link href="/" className="flex min-h-11 shrink-0 items-center" aria-label="CH Beautyroom – zur Startseite">
            <Logo hell={ueberHero} />
          </Link>

          <nav aria-label="Hauptnavigation" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {navigation.map((eintrag) => (
                <li key={eintrag.href}>
                  <Link
                    href={eintrag.href}
                    className="label flex min-h-11 items-center"
                    style={{
                      color: ueberHero ? 'rgb(247 242 238 / 0.92)' : 'var(--color-ink)',
                      transition: 'color var(--dauer-menue) ease, opacity var(--dauer-klein) ease',
                    }}
                  >
                    {eintrag.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="#termin" className={`knopf hidden sm:inline-flex ${ueberHero ? 'knopf-hell' : 'knopf-voll'}`}>
              Termin anfragen
            </Link>

            <button
              type="button"
              onClick={() => setOffen((o) => !o)}
              aria-expanded={offen}
              aria-controls="mobilmenue"
              className="relative -mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
            >
              <span className="nur-sr">{offen ? 'Menü schließen' : 'Menü öffnen'}</span>
              <span aria-hidden="true" className="relative block h-4 w-6">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="absolute left-0 block h-px w-6"
                    style={{
                      top: offen ? '8px' : ['0px', '8px', '16px'][i],
                      opacity: offen && i === 1 ? 0 : 1,
                      transform: offen ? (i === 0 ? 'rotate(45deg)' : i === 2 ? 'rotate(-45deg)' : 'none') : 'none',
                      backgroundColor: ueberHero ? 'var(--color-creme)' : 'var(--color-ink)',
                      transition:
                        'top var(--dauer-klein) var(--ease-out), opacity var(--dauer-klein) var(--ease-out), transform var(--dauer-klein) var(--ease-out), background-color var(--dauer-menue) ease',
                    }}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>

      </header>

      <div
        id="mobilmenue"
        ref={blatt.ref}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        inert={!offen ? true : undefined}
        className="fixed inset-0 z-40 flex flex-col bg-creme lg:hidden"
        style={{
          paddingTop: 'var(--kopf-hoehe)',
          visibility: blatt.ruhtZu ? 'hidden' : 'visible',
          // Nur während des Ziehens angemeldet: Eine dauerhafte Ebene
          // kostet Speicher, auch wenn sich nichts bewegt.
          willChange: blatt.zieht ? 'transform' : undefined,
        }}
      >
        {/*
          Der Griff. Er ist sichtbar, weil eine Geste, die niemand sieht,
          auch niemand findet – und er ist 36 Pixel hoch, damit ein Daumen
          ihn ohne Zielen trifft.
        */}
        <div
          {...blatt.griff}
          className="flex h-9 shrink-0 cursor-grab items-center justify-center active:cursor-grabbing"
        >
          <span
            aria-hidden="true"
            className="block h-1 w-10 rounded-full bg-ink/20"
            style={{
              backgroundColor: blatt.zieht ? 'rgb(30 26 24 / 0.38)' : undefined,
              transition: 'background-color var(--dauer-druck) var(--ease-out)',
            }}
          />
        </div>

        <nav aria-label="Navigation im Menü" className="huelle flex-1 overflow-y-auto pb-10 pt-4">
          <ul className="flex flex-col">
            {navigation.map((eintrag) => (
              <li key={eintrag.href} className="border-b border-ink/10">
                <Link href={eintrag.href} onClick={schliessen} className="block py-5 font-serif text-4xl">
                  {eintrag.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link href="#termin" onClick={schliessen} className="knopf knopf-voll mt-10 w-full">
            Termin anfragen
          </Link>

          <p className="mt-8 text-sm text-leise">
            Homestudio in {business.plz} {business.ort}. {business.kurzsatz}
          </p>
        </nav>
      </div>
    </>
  );
}
