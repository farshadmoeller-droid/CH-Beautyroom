/**
 * Eine Feder, und was man zum Loslassen braucht.
 *
 * Warum überhaupt? Ein CSS-Übergang hat eine feste Dauer und ein festes
 * Ziel. Man kann ihn nicht mitten im Lauf greifen und umdrehen – er
 * rechnet stur von seinem Startwert zu seinem Endwert. Genau das braucht
 * aber jede Fläche, die jemand mit dem Finger anfassen darf: Sie muss
 * dort weitermachen, wo sie gerade steht, und die Geschwindigkeit der
 * Hand übernehmen.
 *
 * Deshalb hier eine Feder statt einer Kurve. Keine Bibliothek: Apples
 * Modell braucht zwei Zahlen, und die Rechnung dahinter sind vier Zeilen.
 * `framer-motion` wöge dreißig Kilobyte für dieselbe Sache.
 *
 * Die zwei Zahlen sind bewusst nicht Masse/Steifigkeit/Dämpfung. Mit
 * Physikgrößen entwirft niemand – mit „wie stark schwingt es über" und
 * „wie schnell ist es da" schon.
 */

export type FederWerte = {
  /**
   * Dämpfungsverhältnis. 1 heißt: kommt an und bleibt, kein
   * Überschwingen. Unter 1 schwingt es über, kleiner heißt mehr.
   */
  daempfung: number;
  /** Antwort in Sekunden – wie schnell der Wert am Ziel ist. Keine Dauer. */
  antwort: number;
};

/**
 *  Bedienelemente: kein Überschwingen. Eine Fläche, die nur eingeblendet
 *  wurde, darf nicht nachfedern – es gab keinen Schwung, der das erklärt.
 */
export const FEDER_UI: FederWerte = { daempfung: 1, antwort: 0.34 };

/**
 *  Nach einem Wisch oder Wurf. Hier ist das Überschwingen verdient: Die
 *  Hand hat Schwung mitgegeben, und etwas Echtes würde auch überschwingen.
 */
export const FEDER_SCHWUNG: FederWerte = { daempfung: 0.82, antwort: 0.38 };

/** Schubladen und Blätter von unten – Apples eigener Wert für Sheets. */
export const FEDER_BLATT: FederWerte = { daempfung: 0.8, antwort: 0.3 };

/**
 * Wohin ein Wisch gehen *will*.
 *
 * Nicht die Schulformel v²/2a: Scrollen auf jeder Plattform klingt
 * exponentiell ab, und dies ist die Form, die Apple im Beispielcode zu
 * „Designing Fluid Interfaces" ausliefert. Das ist der Unterschied
 * zwischen „rastet beim nächstgelegenen Punkt ein" und „man wirft es".
 */
export function projiziere(tempo: number, verzoegerung = 0.998): number {
  return ((tempo / 1000) * verzoegerung) / (1 - verzoegerung);
}

/**
 * Gummiband an einer Kante.
 *
 * Ein harter Stopp liest sich wie „eingefroren". Ein Widerstand, der mit
 * dem Weg wächst, liest sich wie „reagiert, aber hier ist nichts mehr".
 */
export function gummiband(ueberschuss: number, strecke: number, konstante = 0.55): number {
  return (ueberschuss * strecke * konstante) / (strecke + konstante * Math.abs(ueberschuss));
}

export type FederGriff = {
  /**
   * Neues Ziel. Position *und* Geschwindigkeit bleiben erhalten – das ist
   * der ganze Punkt. Wer bei einer Richtungsumkehr die Geschwindigkeit
   * auf null setzt, baut eine Wand mitten in die Bewegung.
   */
  ziel: (nach: number, werte?: FederWerte) => void;
  /** Anhalten. Der Wert bleibt stehen, wo er steht. */
  stoppen: () => void;
  wert: () => number;
  tempo: () => number;
};

export function federe({
  von,
  nach,
  tempo: startTempo = 0,
  werte = FEDER_UI,
  beiBild,
  beiRuhe,
}: {
  von: number;
  nach: number;
  /** Geschwindigkeit beim Loslassen, in Einheiten pro Sekunde. */
  tempo?: number;
  werte?: FederWerte;
  beiBild: (wert: number) => void;
  beiRuhe?: () => void;
}): FederGriff {
  let x = von;
  let v = startTempo;
  let zielWert = nach;
  let w = werte;
  let bild = 0;
  let letzte = 0;
  let tot = false;

  // Ruhegrenzen am Weg bemessen, nicht absolut: Dieselbe Feder soll bei
  // 8 px und bei 800 px gleich entschlossen anhalten.
  let grenzeWeg = 0;
  let grenzeTempo = 0;
  const grenzen = (strecke: number) => {
    const s = Math.max(1, Math.abs(strecke));
    grenzeWeg = s * 0.002;
    grenzeTempo = s * 0.04;
  };
  grenzen(nach - von);

  const schritt = (zeit: number) => {
    if (tot) return;
    if (letzte === 0) letzte = zeit;
    // Ein Tabwechsel liefert Sprünge von Sekunden. Ungebremst schießt die
    // Feder damit aus dem Bild.
    const dt = Math.min((zeit - letzte) / 1000, 1 / 30);
    letzte = zeit;

    const omega = (2 * Math.PI) / w.antwort;
    // In Teilschritten integrieren. Ein einziger Schritt über 33 ms wird
    // bei einer schnellen Feder instabil und schwingt auf.
    const anzahl = Math.max(1, Math.ceil(dt * 240));
    const h = dt / anzahl;
    for (let i = 0; i < anzahl; i += 1) {
      v += (-(omega * omega) * (x - zielWert) - 2 * w.daempfung * omega * v) * h;
      x += v * h;
    }

    if (Math.abs(x - zielWert) < grenzeWeg && Math.abs(v) < grenzeTempo) {
      x = zielWert;
      v = 0;
      beiBild(x);
      tot = true;
      beiRuhe?.();
      return;
    }

    beiBild(x);
    bild = requestAnimationFrame(schritt);
  };

  bild = requestAnimationFrame(schritt);

  return {
    ziel(neu, neueWerte) {
      if (neueWerte) w = neueWerte;
      zielWert = neu;
      grenzen(neu - x);
      if (tot) {
        // War schon in Ruhe: Lauf neu anwerfen, aber von hier aus.
        tot = false;
        letzte = 0;
        bild = requestAnimationFrame(schritt);
      }
    },
    stoppen() {
      tot = true;
      cancelAnimationFrame(bild);
    },
    wert: () => x,
    tempo: () => v,
  };
}

/**
 * Geschwindigkeit aus den letzten Zeigerbewegungen.
 *
 * Nicht aus den letzten zwei Punkten: Fällt der letzte Schritt kurz vor
 * dem Loslassen auf null – weil der Finger eine Millisekunde stillstand –,
 * wäre das Ergebnis null, obwohl deutlich gewischt wurde. Ein kurzes
 * Fenster über die letzten ~80 ms ist robust gegen diesen Fall.
 */
export class Tempomesser {
  private punkte: { wert: number; zeit: number }[] = [];

  nimm(wert: number, zeit = performance.now()) {
    this.punkte.push({ wert, zeit });
    if (this.punkte.length > 8) this.punkte.shift();
  }

  leeren() {
    this.punkte = [];
  }

  /**
   * Einheiten pro Sekunde.
   *
   * Liegt die letzte Bewegung länger zurück als das Fenster, ist die
   * Antwort null – und das ist keine Formsache: Wer eine Fläche an eine
   * Stelle zieht und dort einen Moment stillhält, hat sie *abgelegt*,
   * nicht geworfen. Ohne diese Abfrage trüge das Tempo der letzten
   * Bewegung über die Pause hinweg und würde die Geste bestätigen,
   * obwohl die Hand längst stand.
   */
  tempo(jetzt = performance.now()): number {
    const letzter = this.punkte[this.punkte.length - 1];
    if (!letzter) return 0;
    if (jetzt - letzter.zeit > 80) return 0;
    // Den ältesten Punkt innerhalb des Fensters suchen.
    let erster = letzter;
    for (let i = this.punkte.length - 1; i >= 0; i -= 1) {
      const p = this.punkte[i];
      if (!p) continue;
      if (letzter.zeit - p.zeit > 80) break;
      erster = p;
    }
    const dt = letzter.zeit - erster.zeit;
    if (dt < 8) return 0;
    return ((letzter.wert - erster.wert) / dt) * 1000;
  }
}
