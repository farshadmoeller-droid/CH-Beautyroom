'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FEDER_BLATT,
  Tempomesser,
  federe,
  gummiband,
  projiziere,
  type FederGriff,
} from '@/lib/feder';
import { useBewegungReduziert } from '@/lib/use-reduced-motion';

/**
 * Ein Blatt, das von unten kommt und das man anfassen darf.
 *
 * Die Entscheidungen, die das Gefühl ausmachen:
 *
 * · **1:1.** Solange der Finger liegt, folgt die Fläche ohne Glättung.
 *   Jede Dämpfung dazwischen liest sich als Verzögerung, und Verzögerung
 *   ist der eine Fehler, von dem sich nichts erholt.
 *
 * · **Vom Griff aus, nicht von der Mitte.** Der Abstand zwischen Finger
 *   und Oberkante bleibt erhalten. Wer beim Greifen auf die Mitte
 *   springt, zerstört die Illusion im ersten Bild.
 *
 * · **Greifen hält an.** Ein Griff während der Bewegung stoppt die Feder
 *   und macht bei ihrem *angezeigten* Wert weiter – nicht bei ihrem Ziel.
 *   Sonst springt die Fläche im Moment des Anfassens.
 *
 * · **Geworfen, nicht eingerastet.** Beim Loslassen wird aus der
 *   Geschwindigkeit der Ruhepunkt vorhergesagt, und erst dieser Punkt
 *   entscheidet über offen oder zu. Ein kurzer, schneller Wisch schließt
 *   deshalb, auch wenn die Fläche kaum einen Zentimeter gewandert ist.
 *
 * · **Die Geschwindigkeit geht über.** Die Feder startet mit dem Tempo
 *   des Fingers. Ohne das sieht man die Naht zwischen Ziehen und
 *   Animation – und diese Naht ist der Unterschied zwischen „gut" und
 *   „flüssig".
 *
 * · **Gummiband nach oben.** Weiter als offen geht nicht, aber es endet
 *   nicht an einer Wand: Der Widerstand wächst mit dem Weg.
 *
 * Gegriffen wird am Balken oben, nicht an der ganzen Fläche. Zwei Gründe:
 * Der Inhalt darf scrollen, ohne mit dem Zug zu streiten, und ein
 * sichtbarer Griff verrät die Geste überhaupt erst. Eine Geste, die
 * niemand findet, ist keine Funktion.
 */
export function useBlatt({ offen, schliessen }: { offen: boolean; schliessen: () => void }) {
  const reduziert = useBewegungReduziert();

  const ref = useRef<HTMLDivElement>(null);
  const feder = useRef<FederGriff | null>(null);
  const messer = useRef(new Tempomesser());

  const y = useRef(0);
  const zieht = useRef(false);
  const griffVersatz = useRef(0);
  const [ziehtAnzeige, setZiehtAnzeige] = useState(false);
  /** Zu und ausgelaufen – erst dann darf die Fläche aus dem Weg. */
  const [ruhtZu, setRuhtZu] = useState(!offen);

  const hoehe = () => ref.current?.offsetHeight ?? window.innerHeight;

  const malen = useCallback((wert: number) => {
    y.current = wert;
    const el = ref.current;
    if (el) el.style.transform = `translate3d(0, ${wert}px, 0)`;
  }, []);

  /** Position ohne Feder setzen – fürs Ziehen und für reduzierte Bewegung. */
  const sofort = useCallback(
    (wert: number) => {
      feder.current?.stoppen();
      feder.current = null;
      malen(wert);
    },
    [malen],
  );

  const laufeZu = useCallback(
    (nach: number, tempo: number, danach?: () => void) => {
      feder.current?.stoppen();
      if (reduziert) {
        // „Bewegung reduzieren" heißt: nicht von selbst durchs Bild
        // fahren. Das Ziehen selbst bleibt – das ist die eigene Hand,
        // keine Animation.
        malen(nach);
        danach?.();
        return;
      }
      feder.current = federe({
        von: y.current,
        nach,
        tempo,
        werte: FEDER_BLATT,
        beiBild: malen,
        beiRuhe: danach,
      });
    },
    [malen, reduziert],
  );

  // Offen/zu von außen. Läuft auch, während gezogen wird – dann gewinnt
  // der Finger, deshalb die Abfrage.
  useEffect(() => {
    if (zieht.current) return;
    if (offen) {
      setRuhtZu(false);
      // Erst aus dem Weg holen, dann im nächsten Bild laufen lassen:
      // sonst animiert etwas, das noch `visibility: hidden` ist.
      const id = requestAnimationFrame(() => {
        if (y.current === 0) return;
        laufeZu(0, 0);
      });
      return () => cancelAnimationFrame(id);
    }
    // Schon unten – das ist der Fall, wenn gerade zugezogen wurde. Dann
    // braucht es keine zweite Feder auf dieselbe Stelle.
    if (Math.abs(y.current - hoehe()) < 0.5) {
      setRuhtZu(true);
      return;
    }
    laufeZu(hoehe(), 0, () => setRuhtZu(true));
    return;
  }, [offen, laufeZu]);

  // Startposition, bevor zum ersten Mal geöffnet wird.
  useEffect(() => {
    if (!offen && y.current === 0) malen(hoehe());
  }, [offen, malen]);

  const beiZeigerAb = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.currentTarget.setPointerCapture(e.pointerId);
      // Anhalten und beim angezeigten Wert weitermachen.
      sofort(y.current);
      zieht.current = true;
      setZiehtAnzeige(true);
      griffVersatz.current = e.clientY - y.current;
      messer.current.leeren();
      messer.current.nimm(y.current);
    },
    [sofort],
  );

  const beiZeigerZug = useCallback(
    (e: React.PointerEvent) => {
      if (!zieht.current) return;
      const roh = e.clientY - griffVersatz.current;
      // Nach unten frei, nach oben gegen das Gummiband.
      const wert = roh >= 0 ? roh : gummiband(roh, hoehe());
      messer.current.nimm(wert);
      malen(wert);
    },
    [malen],
  );

  const beiZeigerAuf = useCallback(
    (e: React.PointerEvent) => {
      if (!zieht.current) return;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      zieht.current = false;
      setZiehtAnzeige(false);

      const tempo = messer.current.tempo();
      const h = hoehe();
      // Wohin der Wisch *will*, nicht wo der Finger aufhört.
      const vorhergesagt = y.current + projiziere(tempo);
      // Und dann der nähere der beiden Ruhepunkte.
      const zu = Math.abs(vorhergesagt - h) < Math.abs(vorhergesagt - 0);

      if (zu) {
        laufeZu(h, tempo, () => {
          setRuhtZu(true);
          schliessen();
        });
      } else {
        laufeZu(0, tempo);
      }
    },
    [laufeZu, schliessen],
  );

  /**
   * Abbruch – der Browser hat den Zeiger genommen, nicht die Nutzerin.
   * Also zurück nach offen, nicht zu: Etwas zu schließen, das niemand
   * geschlossen hat, ist die unangenehmere der beiden Möglichkeiten.
   */
  const beiAbbruch = useCallback(
    (e: React.PointerEvent) => {
      if (!zieht.current) return;
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      zieht.current = false;
      setZiehtAnzeige(false);
      laufeZu(0, 0);
    },
    [laufeZu],
  );

  return {
    ref,
    /** Auf den Griffbalken legen. */
    griff: {
      onPointerDown: beiZeigerAb,
      onPointerMove: beiZeigerZug,
      onPointerUp: beiZeigerAuf,
      onPointerCancel: beiAbbruch,
      style: { touchAction: 'none' as const },
    },
    zieht: ziehtAnzeige,
    ruhtZu,
  };
}
