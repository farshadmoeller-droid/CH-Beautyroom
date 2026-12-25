import { faqSchema } from '@/lib/jsonld';
import Ablauf from '~/komponenten/Ablauf';
import Fragen from '~/komponenten/Fragen';
import Held from '~/komponenten/Held';
import Leistungen from '~/komponenten/Leistungen';
import Pflege from '~/komponenten/Pflege';
import Rundgang from '~/komponenten/Rundgang';
import Teppich from '~/komponenten/Teppich';
import Termin from '~/komponenten/Termin';
import UeberMich from '~/komponenten/UeberMich';

export const dynamic = 'force-static';

export default async function Startseite() {
  const start = (
    <>
      <Held />
      <Leistungen />
      <Rundgang />
      <Ablauf />
      <UeberMich />
      <Teppich />
      <Pflege />
      <Termin />
      <Fragen />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema()) }} />
    </>
  );

  // Die Vorschau hat nur eine Datei, also stecken dort alle Seiten in dieser.
  if (process.env.VORSCHAU) {
    const { default: Seiten } = await import('~/vorschau/Seiten');
    return <Seiten start={start} />;
  }
  return start;
}
