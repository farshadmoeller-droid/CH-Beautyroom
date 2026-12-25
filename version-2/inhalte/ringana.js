/**
 * RINGANA im CH Beautyroom.
 *
 * Quelle der Produkte: die öffentliche Produktliste von ringana.com für
 * Deutschland, Stand 25.12.2026. Namen und Füllmengen stammen von dort,
 * `art` sagt nur, worum es sich handelt.
 *
 * Bewusst nicht dabei:
 *  · Wirkversprechen. Bei Nahrungsergänzung sind sie rechtlich heikel,
 *    und auf der Seite eines Studios haben sie nichts verloren.
 *  · Preise. Die ändert RINGANA, nicht wir – sie stehen im Shop.
 *  · Fotos von RINGANA. Dafür braucht es deren Erlaubnis.
 */
export const ringana = {
  /**
   * TODO: Carinas persönlicher RINGANA-Shop, z. B. 'https://NAME.ringana.com'.
   *
   * Erst mit dieser Adresse zählt eine Bestellung für Carina. Solange das
   * Feld leer ist, öffnet „Bestellen" stattdessen eine E-Mail an sie.
   */
  partnerShop: '',
  marke: 'RINGANA',
  titel: 'Pflege für zuhause.',
  zusatz: 'Frisch von RINGANA.',
  text: 'Frischekosmetik von RINGANA, die du über mich bestellen kannst. Wenn du unsicher bist, was zu deiner Haut passt, frag mich bei deinem Termin.',
  hinweisWimpern:
    'Du trägst eine Wimpernverlängerung? Dann nichts Ölhaltiges an die Wimpern bringen. Und bei einem frischen Tattoo gilt zuerst die Pflegeanleitung, die du von mir bekommst.',
  hinweisInnen:
    'Nahrungsergänzungsmittel sind kein Ersatz für eine ausgewogene Ernährung. In Schwangerschaft und Stillzeit oder bei Medikamenten bitte vorher ärztlich abklären.',
  /** Diese Produkte stehen auf der Startseite. */
  startseite: ['fresh-cleanser', 'fresh-hydro-serum', 'fresh-cream-medium', 'fresh-tinted-moisturiser-n1', 'fresh-hand-balm', 'fresh-lip-balm-classic'],
};

export const gruppen = [
  { id: 'alle', label: 'Alle' },
  { id: 'gesicht', label: 'Gesicht' },
  { id: 'lippen', label: 'Lippen & Zähne' },
  { id: 'koerper', label: 'Körper' },
  { id: 'haare', label: 'Haare' },
  { id: 'sets', label: 'Sets & Proben' },
  { id: 'innen', label: 'Von innen' },
];

export const produkte = [
  { gruppe: 'gesicht', slug: 'fresh-cleanser', name: "FRESH cleanser", art: 'Reinigung', menge: '125 ml', form: 'pumpe' },
  { gruppe: 'gesicht', slug: 'fresh-cleansing-water', name: "FRESH cleansing water", art: 'Reinigungswasser', menge: '125 ml', form: 'flasche' },
  { gruppe: 'gesicht', slug: 'fresh-scrub', name: "FRESH scrub face & body", art: 'Peeling für Gesicht und Körper', menge: '200 ml', form: 'tube' },
  { gruppe: 'gesicht', slug: 'fresh-toner-calm', name: "FRESH toner calm", art: 'Gesichtswasser', menge: '125 ml', form: 'flasche' },
  { gruppe: 'gesicht', slug: 'fresh-toner-pure', name: "FRESH toner pure", art: 'Gesichtswasser', menge: '125 ml', form: 'flasche' },
  { gruppe: 'gesicht', slug: 'fresh-hydro-serum', name: "FRESH hydro serum", art: 'Serum', menge: '30 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-anti-wrinkle-serum', name: "FRESH anti wrinkle serum", art: 'Serum', menge: '30 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-eye-serum', name: "FRESH eye serum", art: 'Augenserum', menge: '15 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-eye-cream', name: "FRESH eye cream", art: 'Augencreme', menge: '15 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-cream-light', name: "FRESH cream light", art: 'Gesichtscreme, leicht', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-cream-medium', name: "FRESH cream medium", art: 'Gesichtscreme, mittel', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-cream-rich', name: "FRESH cream rich", art: 'Gesichtscreme, reichhaltig', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-moisturiser-for-men', name: "FRESH moisturiser for men", art: 'Gesichtspflege für Männer', menge: '50 ml', form: 'pumpe' },
  { gruppe: 'gesicht', slug: 'fresh-tinted-moisturiser-n1', name: "FRESH tinted moisturiser SPF 30", art: 'Getönte Tagespflege, vier Töne', menge: '30 ml', form: 'tube' },
  { gruppe: 'gesicht', slug: 'fresh-skin-perfection', name: "FRESH skin perfection", art: 'Gesichtspflege', menge: '30 ml', form: 'pumpe' },
  { gruppe: 'gesicht', slug: 'fresh-overnight-face-treatment', name: "FRESH overnight face treatment", art: 'Nachtpflege', menge: '30 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-sunscreen-face', name: "FRESH sunscreen face", art: 'Sonnenpflege fürs Gesicht', menge: '50 ml', form: 'tube' },
  { gruppe: 'gesicht', slug: 'fresh-adds-glow', name: "ADDS glow", art: 'Zusatzpflege fürs Gesicht', menge: '15 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-adds-repair', name: "ADDS repair", art: 'Zusatzpflege fürs Gesicht', menge: '15 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-adds-effect', name: "ADDS effect", art: 'Zusatzpflege fürs Gesicht', menge: '15 ml', form: 'tropfer' },
  { gruppe: 'gesicht', slug: 'fresh-purifying-mask', name: "FRESH purifying mask", art: 'Gesichtsmaske', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-exfoliating-mask', name: "FRESH exfoliating mask", art: 'Gesichtsmaske, Peeling', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'gesicht', slug: 'fresh-peptide-performance-mask', name: "FRESH peptide performance mask", art: 'Gesichtsmaske', menge: '50 ml', form: 'tiegel' },
  { gruppe: 'lippen', slug: 'fresh-lip-balm-classic', name: "FRESH lip balm classic", art: 'Lippenpflege', menge: '10 ml', form: 'stift' },
  { gruppe: 'lippen', slug: 'fresh-lip-balm-nude-spf-15', name: "FRESH lip balm nude SPF 15", art: 'Lippenpflege mit Lichtschutz', menge: '10 ml', form: 'stift' },
  { gruppe: 'lippen', slug: 'fresh-tinted-balm-rosewood', name: "FRESH tinted balm lip & cheek rosewood", art: 'Getönter Balsam für Lippen und Wangen', menge: '10 ml', form: 'stift' },
  { gruppe: 'lippen', slug: 'fresh-tooth-oil', name: "FRESH tooth oil", art: 'Zahnöl', menge: '125 ml', form: 'flasche' },
  { gruppe: 'lippen', slug: 'fresh-tooth-balm', name: "FRESH tooth balm", art: 'Zahnbalsam', menge: '125 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-body-wash-nbc', name: "FRESH body wash", art: 'Duschpflege', menge: '200 ml', form: 'flasche' },
  { gruppe: 'koerper', slug: 'fresh-soap', name: "FRESH soap", art: 'Seife am Stück', menge: '100 g', form: 'dose' },
  { gruppe: 'koerper', slug: 'fresh-soap-liquid', name: "FRESH soap liquid", art: 'Flüssigseife', menge: '255 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-body-milk-light', name: "FRESH body milk light", art: 'Körpermilch, leicht', menge: '200 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-body-milk-rich', name: "FRESH body milk rich", art: 'Körpermilch, reichhaltig', menge: '200 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-hand-balm', name: "FRESH hand balm", art: 'Handbalsam', menge: '125 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-hand-balm-pocket', name: "FRESH hand balm pocket", art: 'Handbalsam für unterwegs', menge: '50 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-intensive-hand-cream', name: "FRESH intensive hand cream", art: 'Handcreme, intensiv', menge: '50 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-foot-balm', name: "FRESH foot balm", art: 'Fußbalsam', menge: '125 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-light-legs', name: "FRESH light legs", art: 'Beinpflege', menge: '125 ml', form: 'tube' },
  { gruppe: 'koerper', slug: 'fresh-deodorant', name: "FRESH deodorant", art: 'Deodorant', menge: '125 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-deodorant-pocket', name: "FRESH deodorant pocket", art: 'Deodorant für unterwegs', menge: '50 ml', form: 'flasche' },
  { gruppe: 'koerper', slug: 'fresh-stay-fresh', name: "FRESH stay fresh", art: 'Reinigung für unterwegs', menge: '50 ml', form: 'flasche' },
  { gruppe: 'koerper', slug: 'fresh-sunscreen-spf-25', name: "FRESH sunscreen SPF 25", art: 'Sonnenpflege für den Körper', menge: '200 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-after-sun', name: "FRESH after sun & tan booster", art: 'Pflege nach der Sonne', menge: '125 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-baby-body-hair-wash', name: "FRESH baby body & hair wash", art: 'Waschpflege für Babys', menge: '50 ml', form: 'pumpe' },
  { gruppe: 'koerper', slug: 'fresh-baby-bum-cream', name: "FRESH baby bum cream", art: 'Pflegecreme für Babys', menge: '50 ml', form: 'tube' },
  { gruppe: 'haare', slug: 'fresh-volume-shampoo', name: "FRESH volume shampoo", art: 'Shampoo', menge: '200 ml', form: 'flasche' },
  { gruppe: 'haare', slug: 'fresh-repair-shampoo', name: "FRESH repair shampoo", art: 'Shampoo', menge: '200 ml', form: 'flasche' },
  { gruppe: 'haare', slug: 'fresh-hair-treatment', name: "FRESH hair treatment", art: 'Haarkur', menge: '125 ml', form: 'tube' },
  { gruppe: 'sets', slug: 'fresh-skin-care-set-light', name: "FRESH skin care set light", art: 'Pflegeset fürs Gesicht, leicht', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-skin-care-set-medium', name: "FRESH skin care set medium", art: 'Pflegeset fürs Gesicht, mittel', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-skin-care-set-rich', name: "FRESH skin care set rich", art: 'Pflegeset fürs Gesicht, reichhaltig', form: 'dose' },
  { gruppe: 'sets', slug: 'set-for-men', name: "FRESH skin care set for men", art: 'Pflegeset für Männer', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-sample-set-face-light', name: "FRESH sample set face light", art: 'Probierset fürs Gesicht, leicht', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-sample-set-face-medium', name: "FRESH sample set face medium", art: 'Probierset fürs Gesicht, mittel', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-sample-set-face-rich', name: "FRESH sample set face rich", art: 'Probierset fürs Gesicht, reichhaltig', form: 'dose' },
  { gruppe: 'sets', slug: 'fresh-sample-set-for-men', name: "FRESH sample set for men", art: 'Probierset für Männer', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-beautyhair', name: "CAPS beauty & hair", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-cerebro', name: "CAPS cerebro", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-d-gest', name: "CAPS d-gest", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-fem', name: "CAPS fem", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-fem-meno', name: "CAPS fem meno", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-hydro', name: "CAPS hydro", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-immu', name: "CAPS immu", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-mascu', name: "CAPS mascu", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-moodoo', name: "CAPS moodoo", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-move', name: "CAPS move", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'caps-protect', name: "CAPS protect", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'beyond-biotic', name: "BEYOND biotic", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'beyond-omega', name: "BEYOND omega", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'beyond-spermidine', name: "BEYOND spermidine", art: 'Nahrungsergänzung, Kapseln', form: 'dose' },
  { gruppe: 'innen', slug: 'pack-antiox', name: "FRESH pack antiox", art: 'Nahrungsergänzung, Pulver', form: 'dose' },
  { gruppe: 'innen', slug: 'pack-balancing', name: "FRESH pack balancing", art: 'Nahrungsergänzung, Pulver', form: 'dose' },
  { gruppe: 'innen', slug: 'pack-cleansing', name: "FRESH pack cleansing", art: 'Nahrungsergänzung, Pulver', form: 'dose' },
  { gruppe: 'innen', slug: 'ringanabty', name: "RINGANAbty", art: 'Getränk', form: 'flasche' },
  { gruppe: 'innen', slug: 'ringanachi', name: "RINGANAchi", art: 'Getränk', form: 'flasche' },
  { gruppe: 'innen', slug: 'ringanadea', name: "RINGANAdea", art: 'Getränk', form: 'flasche' },
  { gruppe: 'innen', slug: 'ringanaflx', name: "RINGANAflx", art: 'Getränk', form: 'flasche' },
  { gruppe: 'innen', slug: 'ringanaisi', name: "RINGANAisi", art: 'Getränk', form: 'flasche' },
  { gruppe: 'innen', slug: 'complete-d-eat', name: "COMPLETE d-eat", art: 'Pulver zum Anrühren', form: 'dose' },
];
