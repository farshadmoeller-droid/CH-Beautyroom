/**
 * Für die Vorschau als Artifact wird der Bildoptimierer abgeschaltet.
 *
 * Normalerweise liefert Next.js Bilder über `/_next/image?url=…` aus –
 * ein Dienst, der im laufenden Server sitzt. Eine Artifact-Vorschau ist
 * aber nur ein Ordner mit Dateien: Dort gibt es niemanden, der auf diese
 * Abfrage antwortet, und alle Bilder zeigen ins Leere.
 *
 * Mit `ARTEFAKT=1 npm run build` schreibt Next stattdessen die echten
 * Pfade (`/gallery/wimpern-01.webp`) ins Markup, und die lassen sich
 * einsammeln und mitliefern.
 *
 * Das steht hier und nicht in einer Wegwerfdatei, weil die Vorschau sonst
 * jedes Mal neu von Hand zusammengesetzt werden müsste – und weil beim
 * letzten Mal genau das schiefgegangen ist: Ohne diesen Schalter landen
 * sämtliche Bilder unter demselben Dateinamen `assets/image`, und die
 * Vorschau zeigt eine Seite ganz ohne Fotos.
 *
 * Für die echte Webseite ändert sich nichts: Ohne die Variable bleibt
 * der Optimierer an.
 */
const fuerArtefakt = process.env.ARTEFAKT === '1';

/** @type {import('next').NextConfig} */
const konfiguration = {
  images: { unoptimized: fuerArtefakt },
};

export default konfiguration;
