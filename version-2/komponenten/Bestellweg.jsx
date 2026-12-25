import { ringana } from '~/inhalte/ringana';

/** Wer verkauft, wer verschickt, wer daran verdient – offen gesagt. */
export default function Bestellweg() {
  return (
    <p className="bestellweg">
      {ringana.partnerShop
        ? 'Du bestellst in meinem RINGANA-Shop. Vertrag, Bezahlung, Versand und Widerruf laufen direkt über RINGANA, dort stehen auch die aktuellen Preise. Für Bestellungen über diese Links bekomme ich eine Provision, für dich ändert sich am Preis nichts.'
        : 'Über „Bestellen“ schreibst du mir eine E-Mail. Ich melde mich mit dem aktuellen Preis und allem Weiteren, verbindlich wird es erst danach.'}{' '}
      Die Gefäße sind Symbolbilder und zeigen nicht die Originalverpackung.
    </p>
  );
}
