# Auftrag: Webseite für CH Beautyroom

Dieser Text beschreibt die Seite so vollständig, dass sie sich daraus neu
bauen lässt. Er ist aus dem fertigen Stand abgeleitet, nicht aus der
Erinnerung: Jede Zahl darin steht so im Code.

---

## 1 · Was gebaut wird

Eine einseitige Webseite für **CH Beautyroom**, das Homestudio von
**Carina Hinrichs** in 26683 Ramsloh (Saterland, Niedersachsen).

Vier Leistungen: Wimpernverlängerung, Lash Lifting, Brow Lifting und
Fineline-Tattoos.

Das Ziel der Seite ist **eine Terminanfrage**, nicht ein Preis für
Gestaltung. Alles, was dem im Weg steht, fällt weg.

### Was dieses Studio besonders macht — und was daraus folgt

- **Nur eine Kundin gleichzeitig, immer vormittags, ausschließlich
  Frauen.** Das ist kein Nachteil, den man kleinschreibt, sondern das
  Versprechen. Es steht im Hero, im Menü und in der Fußzeile.
- **Homestudio, kein Ladenlokal.** Kein Wartebereich, keine
  Laufkundschaft. Die Seite soll ruhig wirken, nicht geschäftig.
- **Carina arbeitet allein.** Schreibe durchgehend „ich", nie „wir".
- **Anfrage, keine Buchung.** Der Kalender wählt einen Wunschtag; die
  Bestätigung kommt von Carina innerhalb von 24 bis 48 Stunden. Das muss
  auf der Seite stehen, sonst ist es ein Versprechen, das niemand hält.

---

## 2 · Technischer Rahmen

| | |
|---|---|
| Gerüst | Next.js 15, App Router |
| Sprache | TypeScript, `strict` **und** `noUncheckedIndexedAccess` |
| Stil | Tailwind CSS v4, CSS-first (`@theme`, `@layer`) — keine `tailwind.config.js` |
| Formulare | react-hook-form + zod |
| Versand | Resend |
| Bewegung | GSAP + ScrollTrigger nur für zwei scrollgebundene Stellen, Lenis fürs weiche Scrollen, sonst CSS und eine eigene Feder |
| Bilder | sharp in Skripten, `next/image` auf der Seite |

**Feste Regeln:**

- Die Startseite ist `export const dynamic = 'force-static'`.
- **Null Anfragen an Dritte.** Keine Schriften von Google-Servern zur
  Laufzeit (`next/font` lädt sie beim Bauen), kein Analytics, keine
  Karten-Einbettung, kein Instagram-Widget. Das ist messbar und wird
  geprüft.
- `RESEND_API_KEY` wird **nur serverseitig** gelesen und erreicht nie den
  Browser. `.env.local` bleibt in `.gitignore`.
- **Genau eine** Next-Konfigurationsdatei. Mehr dazu unter „Fallen".

---

## 3 · Gestaltungssystem

Die Anmutung: ruhig, warm, viel Weißraum. Eine Serifenschrift für
Überschriften, eine Serifenlose für Text. Eine einzige Akzentfarbe.

### Farben

```css
--color-creme:       #f7f2ee;  /* Grundfläche der ganzen Seite */
--color-blush:       #ead9d0;  /* abgesetzte Abschnitte und Karten */
--color-akzent:      #c08a75;  /* Roségold – nur Flächen und Linien */
--color-akzent-text: #8f5138;  /* 5,6:1 auf Creme – der Akzent als Schrift */
--color-akzent-rand: #a3654c;  /* 4,2:1 auf Creme – Ränder und Trenner */
--color-ink:         #1e1a18;  /* Fließtext und Überschriften */
--color-leise:       #6b605a;  /* Nebentext auf Creme */
--color-leise-stark: #5f554f;  /* Nebentext auf Blush – dort reicht leise nicht */
--color-espresso:    #141110;  /* Fußzeile und dunkle Abschnitte */
```

Dass es **drei** Akzenttöne gibt, ist Absicht: `--color-akzent` hat als
Schrift auf Creme zu wenig Kontrast. Wer ihn trotzdem als Textfarbe
einsetzt, reißt die Grenze. Fläche, Rand und Schrift sind drei
verschiedene Aufgaben mit drei verschiedenen Werten.

### Schrift

Instrument Serif für Überschriften, Inter für alles andere. Beide über
`next/font`, nie als Laufzeit-Anfrage.

**Laufweite ist größenabhängig — ein Wert für alle Größen ist immer
irgendwo falsch.** Große Schrift liest sich sonst zu locker gesetzt,
kleine zu eng. Die Zeilenhöhe läuft umgekehrt mit.

| Klasse | Größe | Zeilenhöhe | Laufweite |
|---|---|---|---|
| `.h-riesig` | `min(clamp(3rem, 11vw, 9rem), 15vh)` | 0.92 | −0.02em → −0.028em (≥640) → −0.034em (≥1024) |
| `.h-gross` | `clamp(2.4rem, 6.5vw, 5rem)` | 0.98 | −0.016em → −0.02em → −0.024em |
| `.h-abschnitt` | `clamp(2rem, 4.5vw, 3rem)` | 1.05 | −0.012em |
| `.h-klein` | `clamp(1.4rem, 2.4vw, 1.75rem)` | 1.15 | −0.005em |
| `.label` | 0.6875rem, Versalien | 1.2 | **+**0.18em |
| Fließtext | 1rem, Schriftstärke 300 | 1.65 | 0 |

Die Stufung hängt an den Haltepunkten, weil die Größen an `vw` hängen:
`.h-riesig` ist auf dem Telefon rund 3 rem groß und auf dem Schreibtisch
bis 9 rem. Eine einzige em-Angabe wäre an einem der beiden Enden daneben.

`font-optical-sizing` **nicht** setzen — Instrument Serif ist
einschnittig, die Zeile wäre wirkungslose Dekoration.

### Maße

```css
--kopf-hoehe:  76px;   /* ≥1024: 84px */
--huelle-max:  1280px;
--huelle-rand: 20px;   /* ≥640: 40px · ≥1024: 80px */
```

### Bewegungsgrundlagen

```css
--ease-out:     cubic-bezier(0.23, 1, 0.32, 1);     /* alles, was kommt oder geht */
--ease-in-out:  cubic-bezier(0.77, 0, 0.175, 1);    /* Bewegung innerhalb des Bildes */
--ease-drawer:  cubic-bezier(0.32, 0.72, 0, 1);     /* Flächen von unten */

--dauer-druck:      160ms;
--dauer-klein:      200ms;
--dauer-menue:      250ms;
--dauer-flaeche:    300ms;
--dauer-enthuellen: 620ms;
```

Die eingebauten CSS-Kurven sind zu schwach: `ease-out` wirkt bei gleicher
Dauer schlapp, wo diese Kurve entschlossen wirkt. **`ease-in` kommt
nirgends vor** — es beginnt langsam, genau in dem Moment, in dem jemand
hinsieht.

---

## 4 · Bewegungsregeln

Diese Regeln gelten für jede Animation auf der Seite. Sie sind keine
Geschmacksfrage; jede hat einen Grund.

1. **Bedienelemente bleiben unter 300 ms.** Alles darüber fühlt sich zäh
   an. Ausnahme ist das Enthüllen beim Scrollen (620 ms): Das ist
   Werbefläche, keine Bedienung.
2. **Nur `transform` und `opacity`.** Beide laufen auf dem Compositor.
   Alles andere kostet Layout und verliert Bilder, wenn der Browser
   gerade lädt.
3. **Rückmeldung beim Drücken, nicht beim Loslassen.** `:active`, nicht
   `click`. Rückmeldung, die auf das Loslassen wartet, fühlt sich tot an.
4. **Ein Auftritt pro Behälter.** Der Abschnitt bewegt sich nicht, nur
   sein Inhalt — und zwar als eine Geste.
5. **Staffelung ungleichmäßig.** Gleiche Abstände lesen sich wie ein
   Metronom. Die Hauptsache beginnt bei 0, Begleitendes folgt mit kürzer
   werdenden Schritten (etwa 0 · 110 · 200 · 270 · 330 · 390 ms).
6. **Die Hauptsache reist am weitesten.** Wer alles gleich weit bewegt,
   hat keine Hierarchie.
7. **Nie `scale(0)` als Eintritt.** Nichts in der Wirklichkeit entsteht
   aus dem Nichts. `scale(0.96)` für Dialoge.
8. **Hover nur hinter `@media (hover: hover) and (pointer: fine)`.** Ein
   Tipp auf dem Telefon löst sonst einen Hover aus, der hängen bleibt.
9. **Jede Animation wird einmal gespielt, nicht bei jedem Vorbeiscrollen.**
   Eine Seite, die wieder animiert, kämpft gegen ihre Leserin.
10. **Die reduzierte Fassung gehört zur Animation, nicht hinterher.**

### Die Feder

Für alles, was eine Hand anfassen darf, reicht ein CSS-Übergang nicht:
Er hat eine feste Dauer und ein festes Ziel und lässt sich nicht mitten
im Lauf greifen und umdrehen.

Also eine eigene Feder, rund 200 Zeilen, **ohne Bibliothek** —
framer-motion wöge dreißig Kilobyte für dieselbe Sache. Sie trägt Apples
zwei Parameter statt Masse/Steifigkeit/Dämpfung, weil mit Physikgrößen
niemand entwirft:

```ts
FEDER_UI      = { daempfung: 1.0,  antwort: 0.34 }  // kein Überschwingen
FEDER_SCHWUNG = { daempfung: 0.82, antwort: 0.38 }  // nach einem Wurf
FEDER_BLATT   = { daempfung: 0.8,  antwort: 0.3  }  // Schubladen
```

Überschwingen ist **nur erlaubt, wenn die Geste Schwung mitgegeben hat.**
Eine Fläche, die bloß eingeblendet wurde, darf nicht nachfedern — es gab
keinen Schwung, der das erklärt.

Dazu zwei Hilfsfunktionen:

```ts
/* Wohin ein Wisch WILL – nicht, wo der Finger aufhört.
   Nicht die Schulformel v²/2a: Scrollen klingt exponentiell ab. */
projiziere(tempo, traegheit) = (tempo / 1000) * traegheit / (1 - traegheit)

/* Widerstand, der mit dem Weg wächst, statt einer Wand. */
gummiband(ueberschuss, strecke, k = 0.55)
  = (ueberschuss * strecke * k) / (strecke + k * |ueberschuss|)
```

**Zwei verschiedene Trägheiten**, und das ist wichtig: `0.998` fürs
Blättern, `0.995` fürs Weglegen. Wer versehentlich blättert, wischt
einmal zurück. Wer versehentlich wegwirft, sucht seine Stelle in der
Galerie. Die unangenehmere Folge braucht die entschiedenere Geste.

**Die Geschwindigkeitsmessung mittelt über die letzten ~80 ms** — nicht
über die letzten zwei Punkte, sonst ergibt ein Finger, der kurz vor dem
Loslassen eine Millisekunde stillstand, Tempo null. Und: Liegt die letzte
Bewegung länger zurück als dieses Fenster, ist die Antwort **null**. Wer
eine Fläche hinzieht und stillhält, hat sie abgelegt, nicht geworfen.

### Was anfassbar sein muss

Für jede dieser Flächen gilt: 1:1 am Finger, Greifen hält die laufende
Feder an und macht bei ihrem **angezeigten** Wert weiter (nie beim Ziel —
sonst springt es im Moment des Anfassens), beim Loslassen geht die
Geschwindigkeit in die Feder über.

- **Menü auf dem Telefon** — Schublade von unten, mit **sichtbarem
  Griffbalken**. Eine Geste, die niemand sieht, findet niemand. Gegriffen
  wird nur am Balken, nicht an der ganzen Fläche: Der Inhalt darf
  scrollen, ohne mit dem Zug zu streiten.
- **Großbild der Galerie** — seitwärts blättern, nach unten weglegen.
  Beim Weglegen schrumpft die Fläche leicht (nicht unter 0,88) und der
  Hintergrund wird klarer: Die Zwischenbilder sollen zeigen, wohin das
  führt, statt nur zum Ergebnis zu interpolieren.
- **Vorher-Nachher-Regler** — 1:1, aber **ohne** Schwung. Einen Regler
  legt man hin, man wirft ihn nicht.

**Die Achse entscheidet sich nach zehn Pixeln.** Bis dahin laufen beide
Deutungen mit. Wer sofort festlegt, erwischt bei einem schrägen Zug die
falsche; wer zu lange wartet, fühlt sich klebrig an. X und Y sind **zwei
getrennte Federn** — eine einzige Feder auf der Strecke im Raum läuft aus
dem Takt, sobald die Achsen verschieden schnell sind.

**Abbruch ist nicht Loslassen.** Ein `pointercancel` heißt, dass der
Browser den Zeiger übernommen hat — niemand hat etwas entschieden. Die
Geste dann als Loslassen zu behandeln würde sie *bestätigen*: Ein
abgebrochener Zug nach unten könnte das Bild wegwerfen, ohne dass es
gewollt war. Also zurück in die Ruhelage, ohne Ergebnis.

---

## 5 · Seitenaufbau

Eine Seite, neun Abschnitte, in dieser Reihenfolge.

### Kopfzeile (fest)

Über dem Hero durchsichtig, danach Glasfläche mit Weichzeichner. Ob
darunter ein Hero liegt, entscheidet **das Vorhandensein der Sektion im
DOM, nicht der Pfad** — sonst stimmt es in einer Vorschau unter einem
Unterpfad nicht.

Links das Monogramm plus „Beautyroom / Ramsloh"; die volle Wortmarke mit
Namenszeile bleibt der Fußzeile vorbehalten, weil sie bei 34 Pixel Höhe
nicht mehr lesbar wäre. Rechts vier Links und ein fester Knopf „Termin
anfragen" — der muss auf jeder Scrollhöhe erreichbar sein.

Über dem Foto bekommt die Kopfzeile einen schmalen Schutzverlauf, damit
die cremefarbene Wortmarke ihre Kontrastgrenze hält. Darunter **keine
harte Trennlinie, sondern eine Scrollkante**: ein kurzer Verlauf von 20
Pixeln. Eine Linie behauptet eine Grenze, die es nicht gibt — der Inhalt
läuft darunter weiter.

### 1 · Hero

Volle Bildschirmhöhe, ein einziges Foto von Carina, dunkler Verlauf
darüber, Text unten links.

- Überschrift **Wort für Wort** eingeblendet, Staffelung wie oben.
- Auf großen Schirmen ist die Textspalte auf `54%` begrenzt, damit die
  Überschrift nicht quer über Carinas Gesicht läuft.
- Das Foto sitzt in einem Rahmen von `112%` Höhe mit `-12%` Versatz nach
  oben: Der Parallax braucht Vorrat, sonst reißt unten eine Lücke auf.
- Das kleine Label über der Überschrift bekommt eine eigene halbdurch­
  sichtige Fläche. Elf Pixel Schrift auf einem hellen Ärmel reißen sonst
  die Kontrastgrenze — gemessen hebt das 4,3:1 auf über 7:1, ohne das
  ganze Bild abzudunkeln.
- Rechts eine Glaskarte mit drei Zahlen, die beim Erscheinen hochzählen.
  **Dunkel getönt, nicht hell** — eine helle Tönung über einem hellen
  Foto nimmt der cremefarbenen Schrift den Kontrast.

### 2 · Aussage

Ein langer Serifensatz, durch den beim Scrollen die Einfärbung wandert
(GSAP + ScrollTrigger). Zwischen den Wörtern sitzen zwei kleine
pillenförmige Bilder. Das ist die eine Stelle, an der die Seite sich
etwas erlaubt.

### 3 · Leistungen

Vier Karten auf einer Schiene mit `scroll-snap` (unter 1024 px ein
einfaches Raster untereinander). Jede Karte: Bild im Hochformat,
Überschrift, Absatz, vier Stichpunkte, Link zur Anfrage.

Eine horizontal festgepinnte Fassung wurde **verworfen**: Die Karten sind
höher als ein 900-Pixel-Fenster, und die Überschrift verschwand hinter
der Kopfzeile.

### 4 · Ablauf

Drei typografische Spalten mit Haarlinien — Beratung, Behandlung, Pflege,
nummeriert 01/02/03.

**Bewusst ohne Bilder.** Für Beratung und Pflege gibt es keine echten
Fotos, und ein Homestudio inszeniert sein Beratungsgespräch nicht.
**Und bewusst ohne Durchsichtigkeit:** Eine frühere Fassung ließ Schritt
02 und 03 auf 45 % Deckkraft stehen, damit eine Überblendung einen Bezug
hat. Gemessen standen sie damit bei 1,58:1 — unter jeder
Lesbarkeitsgrenze. Eine Bewegung, die Text unlesbar macht, verliert gegen
den Text. Alle drei Schritte stehen jetzt bei 5,48:1, und es gibt keinen
„aktiven", weil es nichts gäbe, worauf er sich bezöge.

### 5 · Galerie

Mauerwerk-Raster, elf echte Fotos, Filterleiste darüber (Alle / Wimpern /
Lifting / Fineline).

Die Filterleiste nutzt den **Zuschnitt-Trick**: zwei identische Listen
übereinander, die obere gefüllt und per `clip-path` auf den aktiven Knopf
beschnitten. Der Übergang animiert den Zuschnitt, nicht die Farbe — so
wandert die Markierung, statt zu blinken.

Ein Bild ist ein Vorher-Nachher-Paar und bekommt im Großbild einen
Regler. **Dieses Paar steht an erster Stelle** — das hat Folgen für die
Gesten, siehe oben.

### 6 · Über mich

Porträt links in einer oben abgerundeten Form, Text rechts: drei Absätze
in Ich-Form, ein Zitat an einer Akzentlinie, drei kurze Spalten
(Hygiene, Zeit, Weiterbildung).

### 7 · Instagram

Sechs quadratische Vorschaubilder und ein Knopf zum Profil. **Als Bilder
mitgeliefert, nicht als Einbettung** — ein Instagram-Widget wäre eine
Anfrage an Dritte.

### 8 · Termin

Der wichtigste Abschnitt. Zwei Reiter:

**Beauty-Termin** — Vorname, Nachname, Telefon, E-Mail, Leistung
(Auswahl), **Kalender** für den Wunschtag, Zeitfenster, Nachricht.

Der Kalender: Montag bis Freitag, zwei Fenster (08–10, 10–12 Uhr),
frühestens in 24 Stunden, höchstens 90 Tage voraus, gesperrte Tage aus
einer Liste. Jeder Tag ist ein `gridcell` mit vollständigem
`aria-label` — Wochentag, Datum und, wenn nicht buchbar, der Grund.

**Fineline-Tattoo** — eigenes Formular: Motividee statt Kalender,
Körperstelle, Größe, bis zu drei Bilder (je 5 MB, JPEG/PNG/WebP),
Bestätigung „ab 18".

Beide: Honigtopf-Feld (sichtbar nur für Automaten), Mindest-Ausfüllzeit
von 3 Sekunden, serverseitige Prüfung mit zod, Ratenbegrenzung auf fünf
Anfragen pro Stunde und IP, Referenznummer im Format
`CHB-JJJJMMTT-XXXX`. Zwei Mails gehen raus: eine an Carina, eine an die
Kundin. Der Versand läuft auf der Node-Laufzeit, nicht auf Edge.

Über dem Formular steht: *Das ist eine Anfrage, keine feste Buchung.*

### 9 · Häufige Fragen

Ziehharmonika mit `aria-expanded`/`aria-controls`, Höhe über
`scrollHeight` animiert.

Strukturierte Daten gibt es zweimal: `FAQPage` für diesen Abschnitt und
`BeautySalon` im Kopf der Seite — mit Anschrift, Koordinaten,
Öffnungszeiten, Leistungskatalog und Einzugsgebiet. Für ein Studio, das
über die Ortssuche gefunden werden muss, ist das der wirksamste Teil der
Suchmaschinenarbeit.

### Fußzeile

Volle Wortmarke, Kurzsatz, Navigation, Instagram, Impressum und
Datenschutz, Einzugsgebiet.

---

## 6 · Barrierefreiheit

Drei Systemwünsche werden beantwortet, nicht nur einer:

- **`prefers-reduced-motion: reduce`** — nichts wird versteckt und wieder
  eingeblendet; der Text steht einfach da, ohne Umweg über JavaScript.
  Ziehen bleibt erhalten: Das ist die eigene Hand, keine Animation.
- **`prefers-reduced-transparency: reduce`** — Glasflächen werden dicht,
  der Weichzeichner fällt weg. Die Flächen bleiben, nur eben deckend.
- **`prefers-contrast: more`** — Flächen fast deckend, Ränder sichtbar
  statt angedeutet. Die Ränder sind das Wichtigere: Wer das einstellt,
  verliert an schwachen Kanten die Form, nicht die Farbe.

**Achtung auf die Kaskade:** Diese Regeln müssen in derselben `@layer`
stehen wie die Klassen, die sie überschreiben. Ebenen schlagen
Spezifität — aus `@layer base` käme keine davon gegen eine Klasse aus
`@layer components` an, so genau sie auch geschrieben wäre.

Weiter:

- Genau ein `h1` pro Seite.
- Jedes Bild hat `alt`; rein dekorative bekommen `alt=""` und
  `aria-hidden`.
- Alle Ziele mindestens 44 Pixel hoch.
- Fokusring nur für die Tastatur (`:focus-visible`), nicht für die Maus.
- Sprunglink zum Inhalt.
- Dialoge: Fokusfalle, Escape, Scrollsperre, Fokus zurück zum Auslöser.
- Kein Querscrollen bei 390, 768 und 1440 Pixeln.

**Kontrast wird gemessen, nicht geschätzt.** Bei Text auf Fotos reicht
das Auge nicht: Messen heißt Bildschirmfoto, Hintergrundhelligkeit im
95. Perzentil, Verhältnis ausrechnen.

---

## 7 · Inhalt und Ton

Aller Text steht in **einer** Datei (`content/site.ts`), nicht im Markup.
Carina soll etwas ändern können, ohne eine Komponente zu suchen.

**Ton:** ruhig, konkret, in Ich-Form. Keine Superlative, keine
Ausrufezeichen, keine Marketingfloskeln. „Immer nur eine Kundin im
Studio, keine Tür, die nebenbei aufgeht" sagt mehr als „exklusives
Wohlfühlambiente".

**Bildbeschreibungen nennen keine Namen, Initialen oder Daten**, auch
wenn sie auf den Tattoo-Fotos stehen. Ein Alt-Text ist maschinenlesbar
und wird durchsuchbar — das wären Angaben über Menschen, die nie gefragt
wurden. Beschrieben wird nur die Art des Motivs.

**Keine Platzhalter im fertigen Stand.** Jedes Bild ist eine echte
Arbeit. Erfundene Bewertungen, erfundene Kundenzahlen und Fotos aus
Bilddatenbanken, die so tun, als wären sie aus dem Studio, haben hier
nichts zu suchen.

**Bildbearbeitung:** zwei bewusst verschiedene Looks. Wimpern und Brauen
bekommen eine warme Farbgradation; Fineline-Arbeiten warmes Schwarzweiß
in demselben Akzentton. Drei Gründe: Ein Teil der Vorlagen war schon
schwarzweiß und Farbe lässt sich nicht zurückholen; feine Linienarbeit
lebt vom Kontrast zwischen Nadel und Haut, und Hauttöne lenken davon ab;
so bekommt die Kategorie ein eigenes Gesicht, ohne aus der Palette zu
fallen.

---

## 8 · Rechtliches

Impressum nach § 5 DDG und Datenschutzerklärung nach DSGVO, beide als
eigene Seiten. Ins Impressum gehören Name, vollständige Anschrift,
Telefon, E-Mail und die Angabe zur Umsatzsteuer; beim Tätowieren
zusätzlich die zuständige Behörde.

In die Datenschutzerklärung gehört, was das Anfrageformular erhebt, wohin
es geht (Versanddienst), wie lange es bleibt und welche Rechte bestehen.

**Diese Texte sind Vorlagen, keine Rechtsberatung** — vor dem
Veröffentlichen prüfen lassen.

---

## 9 · Fallen

Jede davon ist in diesem Projekt wirklich passiert und hat Zeit gekostet.

**Ein `backdrop-filter` macht aus einem Element einen Bezugsrahmen für
alles, was darin `position: fixed` ist.** Die Schublade des Mobilmenüs
lag in der Kopfzeile, und deren Glasfläche hat ihr `inset: 0` auf die
Leiste bezogen: **76 Pixel hoch statt 844.** Die Menüpunkte standen ohne
Fläche über dem Foto. Sichtbar wurde es erst beim Öffnen, weil die
Kopfzeile über dem Hero durchsichtig ist und das Glas genau in dem
Moment entsteht. → Die Schublade gehört **neben** die Kopfzeile.

**Ohne `draggable={false}` startet der Browser sein eigenes Bild-Ziehen
und schickt `pointercancel`.** Der Zeigerfang ist damit weg und jeder
Regler auf einem Bild bleibt nach einer einzigen Bewegung stehen. Auf dem
Touchscreen fällt das nicht auf — dort gibt es kein Bild-Ziehen.

**Abschnitte, die im CSS auf `opacity: 0` starten und per JavaScript
aufgedeckt werden, sind ohne JavaScript unsichtbar** — obwohl der Server
den Text mitliefert. Es braucht eine Klasse auf `<html>`, die ein
Inline-Skript im `<head>` entfernt. Inline und oben, damit es vor dem
ersten Bild läuft; ein Skript am Seitenende lässt den Inhalt aufblitzen.
Und: Die Klasse muss auch wirklich gesetzt werden — in diesem Projekt
stand die Regel monatelang im CSS, ohne dass sie je jemand ausgelöst hat.

**Next liest genau eine Konfigurationsdatei.** Eine zweite daneben
(`next.config.mjs` neben `next.config.ts`) verdeckt die andere
lautlos — samt `poweredByHeader: false` und sämtlichen
Sicherheits-Headern. Nachmessen am laufenden Server, nicht im Code lesen.

**Ein Skript, das Platzhalterbilder erzeugt, muss überspringen, was schon
existiert.** Sonst überschreibt ein versehentlicher Aufruf sämtliche
echten Fotos. Nur ein ausdrückliches `--alles` darf überschreiben.
Ob ein Bild echt ist, prüft man über die Farbstreuung: eine
Platzhalterfläche liegt unter 18, ein Foto darüber.

**Ein Prüfskript, das aus dem falschen Grund grün ist, ist schlimmer als
keins.** In diesem Projekt bestand eine Gestenprüfung nur deshalb, weil
sich gar nichts bewegte. Jede Prüfung muss auch einmal rot gewesen sein.

---

## 10 · Fertig heißt

- `tsc --noEmit` und ESLint ohne Befund.
- Kein Querscrollen bei 390, 768 und 1440 Pixeln.
- Genau ein `h1`, kein Bild ohne `alt`.
- **Null** Anfragen an fremde Hosts.
- Alle vier Sicherheits-Header kommen beim laufenden Server an.
- Bei reduzierter Bewegung ist sofort alles sichtbar.
- Jede anfassbare Fläche folgt nachweislich 1:1, lässt sich mitten im
  Lauf umkehren und wird von einem kurzen Wisch geworfen.
- Jeder Kontrastwert gemessen, nicht geschätzt.
