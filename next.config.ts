import type { NextConfig } from 'next';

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
 * einsammeln und mitliefern. Ohne die Variable bleibt für die echte
 * Webseite alles, wie es war.
 *
 * Dieser Schalter stand kurzzeitig in einer eigenen `next.config.mjs`.
 * Das war ein Fehler: Next liest nur eine Konfigurationsdatei, und die
 * `.mjs` verdeckte diese hier – mitsamt `poweredByHeader: false` und
 * allen vier Sicherheits-Headern. Deshalb gehört er hier hinein.
 */
const fuerArtefakt = process.env.ARTEFAKT === '1';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: fuerArtefakt,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
