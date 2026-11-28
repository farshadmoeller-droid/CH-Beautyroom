'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GalerieBild } from '@/content/site';
import BeforeAfter from '@/components/sections/BeforeAfter';
import {
  FEDER_SCHWUNG,
  FEDER_UI,
  Tempomesser,
  federe,
  projiziere,
  type FederGriff,
} from '@/lib/feder';
import { useBewegungReduziert } from '@/lib/use-reduced-motion';

/**
 * Großbild.
 *
 * Der Auftritt folgt dem Muster für Dialoge: aus `scale(0.96)` und
 * durchsichtig in 250 ms herein, der Hintergrund blendet gleichzeitig
 * mit, damit beide als eine Fläche gelesen werden. Kein `scale(0)` –
 * nichts in der Wirklichkeit entsteht aus dem Nichts.
 *
 * Danach gehört es dem Finger:
 *
 * · **Seitwärts** blättert. Nicht „Wisch erkannt, nächstes Bild", sondern
 *   die Bilder liegen an einer Spur und folgen 1:1. Man sieht das nächste
 *   kommen, kann auf halbem Weg umentscheiden und zurückziehen.
 *
 * · **Nach unten** legt es weg. Dabei schrumpft die Fläche leicht und der
 *   Hintergrund wird klarer – die Zwischenbilder zeigen an, wohin das
 *   führt, statt nur zum Ergebnis zu interpolieren.
 *
 * · **Die Achse entscheidet sich nach zehn Pixeln.** Bis dahin laufen
 *   beide Deutungen mit. Wer sofort festlegt, erwischt bei einem schrägen
 *   Zug die falsche; wer zu lange wartet, fühlt sich klebrig an.
 *
 * · **X und Y sind zwei Federn.** Eine einzige Feder auf der Strecke im
 *   Raum läuft aus dem Takt, sobald die Achsen verschieden schnell sind.
 *
 * Beim Vorher-Nachher-Paar liegt darunter ein zweiter Zieher. Die beiden
 * teilen sich die Achsen statt zu kämpfen: Der Regler nimmt die
 * Waagerechte, das Weglegen nach unten bleibt. Wer waagerecht zieht,
 * zieht am Regler, und das Großbild tritt für diesen Zug ganz zurück –
 * es bewegt sich nicht ein Pixel mit.
 *
 * Der erste Entwurf ließ die Geste dort komplett ausfallen. Das war
 * falsch, und zwar sichtbar: Das Vorher-Nachher-Paar steht an erster
 * Stelle in der Galerie. Wer es öffnet, wischt, und nichts passiert,
 * schließt daraus, dass das Großbild sich nicht wischen lässt – und
 * probiert es bei den anderen zehn Bildern nicht mehr.
 */
type Props = {
  bilder: GalerieBild[];
  index: number | null;
  schliessen: () => void;
  wechseln: (index: number) => void;
};

/** Ab hier gilt die Richtung als entschieden. */
const SCHWELLE = 10;

/**
 * Wie weit ein Wisch vorausgerechnet wird – und warum zwei Werte.
 *
 * Blättern darf eifrig sein: Daneben liegt das nächste Bild, ein
 * Fehlgriff kostet einen Wisch zurück. Hier gilt Apples Wert für
 * Scroll-Gefühl.
 *
 * Weglegen darf das nicht. Wer ein Bild versehentlich wegschiebt,
 * verliert seine Stelle in der Galerie und muss sie suchen. Derselbe Wert
 * ließe eine ruhige Bewegung von 100 Pixeln, die noch leicht nachläuft,
 * schon schließen. Also wird hier kürzer vorausgerechnet: Dieselbe Geste
 * muss entschiedener sein, um das unangenehmere Ergebnis auszulösen.
 */
const BLAETTERN_TRAEGHEIT = 0.998;
const WEGLEGEN_TRAEGHEIT = 0.995;

export default function Lightbox({ bilder, index, schliessen, wechseln }: Props) {
  const offen = index !== null;
  const reduziert = useBewegungReduziert();
  const [sichtbar, setSichtbar] = useState(false);
  const [zieht, setZieht] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const spurRef = useRef<HTMLDivElement>(null);
  const blattRef = useRef<HTMLDivElement>(null);
  const grundRef = useRef<HTMLButtonElement>(null);
  const vorherFokus = useRef<HTMLElement | null>(null);

  // Gestenzustand. Bewusst in Refs: Ein Zustand pro Bild würde die Seite
  // sechzigmal in der Sekunde neu bauen, um eine Zahl zu ändern.
  // 'gesperrt': Der Zug gehört einem anderen Element. Er läuft weiter,
  // aber nicht hier.
  const achse = useRef<null | 'x' | 'y' | 'gesperrt'>(null);
  /** Liegt unter dem Finger ein eigener Zieher? Dann nur die Senkrechte. */
  const nurSenkrecht = useRef(false);
  /** Nur freigeben, was auch gefangen wurde – sonst wirft der Browser. */
  const hatFang = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const x = useRef(0);
  const yv = useRef(0);
  const federX = useRef<FederGriff | null>(null);
  const federY = useRef<FederGriff | null>(null);
  const messerX = useRef(new Tempomesser());
  const messerY = useRef(new Tempomesser());
  const ziehtRef = useRef(false);

  const breite = () => blattRef.current?.offsetWidth ?? window.innerWidth;

  /** Beides in einem Zug malen – sonst zerfällt die Fläche in zwei Teile. */
  const malen = useCallback(() => {
    const spur = spurRef.current;
    const blatt = blattRef.current;
    const grund = grundRef.current;
    if (spur) spur.style.transform = `translate3d(${x.current}px, 0, 0)`;
    if (blatt) {
      // Nach unten schrumpft es mit, aber gedeckelt: unter 0,88 liest es
      // sich wie „weggeschossen", nicht wie „weggelegt".
      const weg = Math.max(0, yv.current);
      const schrumpf = Math.max(0.88, 1 - weg / (window.innerHeight * 2.4));
      blatt.style.transform = `translate3d(0, ${yv.current}px, 0) scale(${schrumpf})`;
    }
    if (grund) {
      const weg = Math.max(0, yv.current);
      grund.style.opacity = String(Math.max(0.3, 1 - weg / (window.innerHeight * 0.9)));
    }
  }, []);

  const federnStoppen = useCallback(() => {
    federX.current?.stoppen();
    federY.current?.stoppen();
    federX.current = null;
    federY.current = null;
  }, []);

  // Erst einhängen, dann im nächsten Bild sichtbar schalten – sonst
  // startet der Übergang nicht.
  useEffect(() => {
    if (!offen) {
      setSichtbar(false);
      return;
    }
    const id = requestAnimationFrame(() => setSichtbar(true));
    return () => cancelAnimationFrame(id);
  }, [offen]);

  // Beim Bildwechsel die Spur zurücksetzen, ohne zu animieren: Das neue
  // mittlere Bild steht schon dort, wo das alte Nachbarbild hinlief.
  useEffect(() => {
    federnStoppen();
    x.current = 0;
    yv.current = 0;
    malen();
  }, [index, malen, federnStoppen]);

  const weiter = useCallback(
    (richtung: number) => {
      if (index === null) return;
      wechseln((index + richtung + bilder.length) % bilder.length);
    },
    [index, bilder.length, wechseln],
  );

  useEffect(() => {
    if (!offen) return;
    vorherFokus.current = document.activeElement as HTMLElement | null;
    const vorherOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const behaelter = dialogRef.current;
    behaelter?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });

    const beiTaste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return schliessen();
      if (e.key === 'ArrowRight') return weiter(1);
      if (e.key === 'ArrowLeft') return weiter(-1);
      if (e.key !== 'Tab' || !behaelter) return;
      const ziele = Array.from(behaelter.querySelectorAll<HTMLElement>('button, input'));
      if (ziele.length === 0) return;
      const erstes = ziele[0]!;
      const letztes = ziele[ziele.length - 1]!;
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
  }, [offen, schliessen, weiter]);

  useEffect(() => () => federnStoppen(), [federnStoppen]);

  // ── Geste ──────────────────────────────────────────────────────────────

  const beiAb = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const eigener = !!(e.target as HTMLElement).closest('[data-eigene-geste]');
      nurSenkrecht.current = eigener;
      // Über einem eigenen Zieher nicht fangen: Der Regler hat den Zeiger
      // schon, und zwei Fänger auf einem Zeiger heißt, dass der Regler
      // seinen verliert. Die Ereignisse steigen trotzdem bis hierher auf,
      // also können wir mitlesen, ohne ihm etwas wegzunehmen.
      if (!eigener) {
        e.currentTarget.setPointerCapture(e.pointerId);
        hatFang.current = true;
      }
      federnStoppen();
      achse.current = null;
      start.current = { x: e.clientX, y: e.clientY };
      messerX.current.leeren();
      messerY.current.leeren();
      ziehtRef.current = true;
      setZieht(true);
    },
    [federnStoppen],
  );

  const beiZug = useCallback(
    (e: React.PointerEvent) => {
      if (!ziehtRef.current) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;

      // Bis zur Schwelle laufen beide Deutungen mit. Dann gewinnt die
      // größere Auslenkung, und die andere wird verworfen.
      if (achse.current === null) {
        if (Math.abs(dx) < SCHWELLE && Math.abs(dy) < SCHWELLE) return;
        const gewaehlt = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        // Waagerecht über einem Regler: Der Zug ist nicht unserer. Einmal
        // entschieden bleibt das so, auch wenn der Finger später senkrecht
        // abdriftet – mitten im Zug die Zuständigkeit zu wechseln wäre
        // genau der Ruck, den niemand erklären kann.
        achse.current = gewaehlt === 'x' && nurSenkrecht.current ? 'gesperrt' : gewaehlt;
      }
      if (achse.current === 'gesperrt') return;

      if (achse.current === 'x') {
        x.current = dx;
        messerX.current.nimm(dx);
      } else {
        // Nach oben geht nichts: Darüber liegt nichts, was sich zeigen
        // könnte. Ein Drittel Mitgabe hält es trotzdem lebendig.
        yv.current = dy > 0 ? dy : dy / 3;
        messerY.current.nimm(yv.current);
      }
      malen();
    },
    [malen],
  );

  const beiAuf = useCallback(
    (e: React.PointerEvent) => {
      if (!ziehtRef.current) return;
      if (hatFang.current) {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
        hatFang.current = false;
      }
      ziehtRef.current = false;
      setZieht(false);
      const welche = achse.current;
      achse.current = null;
      if (!welche || welche === 'gesperrt') return;

      if (welche === 'x') {
        const tempo = messerX.current.tempo();
        const b = breite();
        // Wohin der Wisch will – nicht, wo der Finger aufhört.
        const vorhergesagt = x.current + projiziere(tempo, BLAETTERN_TRAEGHEIT);
        const richtung = vorhergesagt > b / 2 ? -1 : vorhergesagt < -b / 2 ? 1 : 0;

        if (richtung === 0) {
          if (reduziert) {
            x.current = 0;
            malen();
            return;
          }
          federX.current = federe({
            von: x.current,
            nach: 0,
            tempo,
            werte: FEDER_UI,
            beiBild: (w) => {
              x.current = w;
              malen();
            },
          });
          return;
        }

        const ziel = -richtung * b;
        if (reduziert) return weiter(richtung);
        federX.current = federe({
          von: x.current,
          nach: ziel,
          tempo,
          werte: FEDER_SCHWUNG,
          beiBild: (w) => {
            x.current = w;
            malen();
          },
          // Erst am Ende umschalten. Das neue mittlere Bild steht dann
          // genau dort, wo das Nachbarbild gerade war – kein Blitzen.
          beiRuhe: () => weiter(richtung),
        });
        return;
      }

      const tempo = messerY.current.tempo();
      const vorhergesagt = yv.current + projiziere(tempo, WEGLEGEN_TRAEGHEIT);
      if (vorhergesagt > window.innerHeight * 0.28) {
        if (reduziert) return schliessen();
        federY.current = federe({
          von: yv.current,
          nach: window.innerHeight,
          tempo,
          werte: { daempfung: 1, antwort: 0.3 },
          beiBild: (w) => {
            yv.current = w;
            malen();
          },
          beiRuhe: schliessen,
        });
        return;
      }

      if (reduziert) {
        yv.current = 0;
        malen();
        return;
      }
      federY.current = federe({
        von: yv.current,
        nach: 0,
        tempo,
        werte: FEDER_UI,
        beiBild: (w) => {
          yv.current = w;
          malen();
        },
      });
    },
    [malen, reduziert, schliessen, weiter],
  );

  /**
   * Abbruch.
   *
   * Nicht dasselbe wie Loslassen. Ein Abbruch heißt, dass der Browser den
   * Zeiger übernommen hat – niemand hat etwas entschieden. Die Geste als
   * Loslassen zu behandeln würde sie *bestätigen*: Ein abgebrochener Zug
   * nach unten könnte das Bild wegwerfen, ohne dass es gewollt war. Also
   * zurück in die Ruhelage, ohne Ergebnis.
   */
  const beiAbbruch = useCallback(
    (e: React.PointerEvent) => {
      if (!ziehtRef.current) return;
      if (hatFang.current) {
        e.currentTarget.releasePointerCapture?.(e.pointerId);
        hatFang.current = false;
      }
      ziehtRef.current = false;
      setZieht(false);
      achse.current = null;
      if (reduziert) {
        x.current = 0;
        yv.current = 0;
        malen();
        return;
      }
      federX.current = federe({
        von: x.current,
        nach: 0,
        werte: FEDER_UI,
        beiBild: (w) => {
          x.current = w;
          malen();
        },
      });
      federY.current = federe({
        von: yv.current,
        nach: 0,
        werte: FEDER_UI,
        beiBild: (w) => {
          yv.current = w;
          malen();
        },
      });
    },
    [malen, reduziert],
  );

  if (index === null) return null;
  const bild = bilder[index];
  if (!bild) return null;

  const nachbar = (richtung: number) =>
    bilder[(index + richtung + bilder.length) % bilder.length];
  const davor = nachbar(-1);
  const danach = nachbar(1);

  /** Ein Bild auf der Spur. */
  const platte = (b: GalerieBild | undefined, versatz: number, tragend: boolean) => {
    if (!b) return null;
    return (
      <div
        key={`${b.src}-${versatz}`}
        aria-hidden={tragend ? undefined : 'true'}
        className="absolute inset-0"
        style={{ transform: `translate3d(${versatz * 100}%, 0, 0)` }}
      >
        {b.vorher && tragend ? (
          // Der Regler bringt seine eigene Geste mit und ist hiermit
          // für die Waagerechte zuständig.
          <div data-eigene-geste className="h-full w-full">
            <BeforeAfter
              vorher={b.vorher}
              vorherAlt={b.vorherAlt ?? 'Vorher'}
              nachher={b.src}
              nachherAlt={b.alt}
            />
          </div>
        ) : (
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-blush">
            <Image
              src={b.src}
              alt={tragend ? b.alt : ''}
              fill
              sizes="90vw"
              draggable={false}
              className="object-contain select-none"
            />
          </div>
        )}
      </div>
    );
  };

  const uebergang = `opacity var(--dauer-menue) var(--ease-out), transform var(--dauer-menue) var(--ease-out)`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={bild.alt}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-10"
    >
      <button
        ref={grundRef}
        type="button"
        aria-label="Großbild schließen"
        onClick={schliessen}
        className="absolute inset-0 cursor-default bg-espresso/90"
        style={{ opacity: sichtbar ? 1 : 0, transition: zieht ? 'none' : `opacity var(--dauer-menue) var(--ease-out)` }}
      />

      <div
        ref={dialogRef}
        className="relative z-10 flex max-h-full w-full max-w-4xl flex-col gap-4"
        style={{
          opacity: sichtbar ? 1 : 0,
          // Während der Geste keinen Übergang: Der müsste gegen die Feder
          // rechnen, und dann hinkt die Fläche hinter dem Finger her.
          transition: zieht ? 'none' : uebergang,
        }}
      >
        <div
          ref={blattRef}
          onPointerDown={beiAb}
          onPointerMove={beiZug}
          onPointerUp={beiAuf}
          onPointerCancel={beiAbbruch}
          className="relative aspect-[4/3] w-full overflow-hidden"
          style={{
            touchAction: 'none',
            transform: sichtbar ? undefined : 'scale(0.96)',
            willChange: zieht ? 'transform' : undefined,
          }}
        >
          <div ref={spurRef} className="absolute inset-0">
            {platte(davor, -1, false)}
            {platte(bild, 0, true)}
            {platte(danach, 1, false)}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-creme/80">{bild.alt}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => weiter(-1)} className="knopf knopf-hell" aria-label="Vorheriges Bild">
              ←
            </button>
            <button type="button" onClick={() => weiter(1)} className="knopf knopf-hell" aria-label="Nächstes Bild">
              →
            </button>
            <button type="button" onClick={schliessen} className="knopf knopf-hell">
              Schließen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
