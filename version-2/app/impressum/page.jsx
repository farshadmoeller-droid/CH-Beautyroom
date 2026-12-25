import Seite, { metadata } from '@/app/impressum/page';

/** Rechtstexte gibt es nur einmal – in Version 1. */
export const dynamic = 'force-static';
export { metadata };
export default function Rechtstext() {
  return <div className="rechtstext" data-grund="hell"><Seite /></div>;
}
