import { kontakt } from '~/inhalte/kontakt';
import { ringana } from '~/inhalte/ringana';

/** Wer verkauft, wer verschickt, wer daran verdient – offen gesagt. */
export default function Bestellweg() {
  return (
    <p className="bestellweg">
      {ringana.partnerShop
        ? 'Du bestellst in meinem RINGANA-Shop. Vertrag, Bezahlung, Versand und Widerruf laufen direkt über RINGANA, dort stehen auch die aktuellen Preise. Für Bestellungen über diese Links bekomme ich eine Provision, für dich ändert sich am Preis nichts.'
        : `Über „Bestellen“ ${kontakt.email ? 'schreibst du mir eine E-Mail' : 'öffnet sich eine Instagram-Nachricht an mich. Der Text mit deinem Produkt ist schon kopiert, du musst ihn nur einfügen'}. Ich melde mich mit dem aktuellen Preis und allem Weiteren, verbindlich wird es erst danach.`}{' '}
      Die Gefäße sind Symbolbilder und zeigen nicht die Originalverpackung.
    </p>
  );
}
