# CH Beautyroom, Version 2

Räumliche Fassung nach dem Aufbau von playfolly.com. Version 1 liegt eine
Ebene höher und wird nur gelesen, nie geschrieben.

```bash
cd version-2
npm install
npm run dev      # http://localhost:3002
npm run build && npm start
```

**Inhalte ändern:** in `../content/site.ts`. Texte, Leistungen, Fragen,
Zeiten und Kontaktdaten gelten für beide Fassungen. Was nur in Version 2
anders ist (kein „nur für Frauen", RINGANA-Beratung als Leistung), steht
in `inhalte/site.js`.

**Bilder ändern:** in `../public`. `npm run dev` und `npm run build` holen
sie von dort. Nur `carina-frei.webp` (Freisteller) und `studio-wand.webp`
(die Wand dahinter) gehören Version 2 allein.

**Formulare und Versand** sind dieselben wie in Version 1. Auch Version 2
braucht dafür `RESEND_API_KEY` in `version-2/.env.local`.

**Veröffentlichen (Vercel):** als Root Directory `version-2` wählen und
„Include files outside the root directory" eingeschaltet lassen.

| Datei | Aufgabe |
|---|---|
| `lib/buehne.js` | 3D-Szene im Hero (three.js) |
| `lib/takt.js` | ein Takt für alle bewegten Teile, rechnet nur Sichtbares |
| `lib/zustand.js` | Farbe, Tag/Nacht, Pause |
| `komponenten/Rundgang.jsx` | drehbarer Ring mit allen Arbeiten |

## RINGANA

Alles dazu steht in `inhalte/ringana.js`. **Carinas persönlicher Shop-Link
gehört dort in das Feld `partnerShop`.** Solange es leer ist, öffnet
„Bestellen" eine Instagram-Nachricht an sie; danach führt jeder Knopf direkt zum
Produkt in ihrem Shop, und der Hinweis auf die Provision erscheint.

## Kontaktwege

`inhalte/kontakt.js`. Ohne E-Mail-Adresse werden Terminanfrage und
Bestellung zu einem fertigen Text für Instagram. Sobald dort eine
E-Mail steht, verschickt das Formular wieder selbst.
