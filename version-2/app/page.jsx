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

export default function Startseite() {
  return (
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
}
