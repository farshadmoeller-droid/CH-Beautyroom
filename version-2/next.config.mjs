import path from 'node:path';
import { fileURLToPath } from 'node:url';

const hier = path.dirname(fileURLToPath(import.meta.url));
const wurzel = path.join(hier, '..');
/** Vorschau als Ordner voller Dateien: kein Server, also kein Bildoptimierer. */
const fuerArtefakt = process.env.ARTEFAKT === '1';

/**
 * Version 2 ist ein eigenes Projekt und liest Version 1 nur mit.
 *
 * Texte, Formulare, Kalender, Prüfregeln und Versand liegen eine Ebene
 * höher und werden von dort eingebunden. Ändert Carina etwas in
 * content/site.ts, stimmt es danach in beiden Fassungen.
 */
const konfiguration = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Lokal in node_modules: Dort sieht der Linter von Version 1 nicht hin.
  distDir: process.env.VERCEL ? '.next' : fuerArtefakt ? 'node_modules/.next-vorschau' : 'node_modules/.next',
  outputFileTracingRoot: wurzel,
  images: { formats: ['image/avif', 'image/webp'], unoptimized: fuerArtefakt },
  experimental: { externalDir: true },
  eslint: { ignoreDuringBuilds: true },
  webpack(config) {
    // Der genaue Pfad muss vor dem allgemeinen stehen.
    config.resolve.alias = { '@/content/site$': path.join(hier, 'inhalte/site.js'), ...config.resolve.alias };
    config.module.rules.push({ test: /booking\/TattooForm\.tsx$/, enforce: 'pre', loader: path.join(hier, 'scripts/satz-streichen.cjs') });
    config.resolve.alias['@'] = wurzel;
    config.resolve.alias['~'] = hier;
    // Sonst holt sich der Code aus Version 1 ein zweites React.
    config.resolve.modules = [path.join(hier, 'node_modules'), 'node_modules'];
    return config;
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
        ],
      },
    ];
  },
};

export default konfiguration;
