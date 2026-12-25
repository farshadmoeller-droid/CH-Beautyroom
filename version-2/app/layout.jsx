import localFont from 'next/font/local';
import { business, seo } from '@/content/site';
import { studioSchema } from '@/lib/jsonld';
import { kontakt } from '~/inhalte/kontakt';
import Kopf from '~/komponenten/Kopf';
import Schluss from '~/komponenten/Schluss';
import './globals.css';

/** Liegt als Datei im Paket – kein Abruf bei Google, weder beim Bauen noch beim Lesen. */
const outfit = localFont({
  src: '../node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-outfit',
  fallback: ['Century Gothic', 'Futura', 'system-ui', 'sans-serif'],
});

export const metadata = {
  metadataBase: new URL(business.domain),
  title: { default: seo.titel, template: seo.titelVorlage },
  description: seo.beschreibung,
  applicationName: business.name,
  authors: [{ name: business.inhaberin }],
  keywords: [...seo.schluesselbegriffe],
  alternates: { canonical: '/' },
  icons: { icon: '/icon.png', apple: '/apple-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'de_DE',
    url: business.domain,
    siteName: business.name,
    title: seo.titel,
    description: seo.beschreibung,
    images: [{ url: seo.ogBild, width: 1200, height: 630, alt: `${business.name} – Homestudio in Ramsloh` }],
  },
  formatDetection: { telephone: false },
};

export const viewport = { themeColor: '#E0AD98', width: 'device-width', initialScale: 1 };

/** Suchmaschinen bekommen nur Kontaktdaten, die es wirklich gibt. */
const studio = { ...studioSchema(), telephone: kontakt.telefon || undefined, email: kontakt.email || undefined };

export default function Rahmen({ children }) {
  return (
    <html lang="de" className={outfit.variable} data-farbe="rose" data-zeit="tag" suppressHydrationWarning>
      <body>
        <a href="#inhalt" className="sprung">Zum Inhalt springen</a>
        <Kopf />
        <main id="inhalt">{children}</main>
        <Schluss />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(studio) }} />
      </body>
    </html>
  );
}
