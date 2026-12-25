'use client';

import { useMemo, useState } from 'react';
import { gruppen, produkte, ringana } from '~/inhalte/ringana';
import Produkt from '~/komponenten/Produkt';

const glatt = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
/** Was man eintippt und was im Namen steht, ist selten dasselbe Wort. */
const NEBENWORTE = { gesicht: 'gesicht face haut', lippen: 'lippen lippe zaehne zahne zahn mund', koerper: 'korper body haut', haare: 'haare haar', sets: 'set geschenk probe proben testen', innen: 'nahrungserganzung kapseln drink getrank' };

export default function Sortiment() {
  const [gruppe, setGruppe] = useState('alle');
  const [suche, setSuche] = useState('');

  const treffer = useMemo(() => {
    const worte = glatt(suche).split(/\s+/).filter(Boolean);
    return produkte.filter((p) => {
      if (gruppe !== 'alle' && p.gruppe !== gruppe) return false;
      const text = glatt(`${p.name} ${p.art} ${NEBENWORTE[p.gruppe]}`);
      return worte.every((w) => text.includes(w));
    });
  }, [gruppe, suche]);

  return (
    <>
      <div className="suche">
        <label htmlFor="ringana-suche" className="nur-sr">Produkt suchen</label>
        <input id="ringana-suche" type="search" placeholder="Suchen, z. B. Serum oder Handcreme" value={suche} onChange={(e) => setSuche(e.target.value)} autoComplete="off" />
        <div className="glas glas-hell suche-gruppen" role="group" aria-label="Nach Bereich filtern">
          {gruppen.map((g) => (
            <button key={g.id} type="button" className="reiter" aria-pressed={gruppe === g.id} onClick={() => setGruppe(g.id)}>{g.label}</button>
          ))}
        </div>
      </div>
      <p className="treffer" role="status">{treffer.length === 1 ? '1 Produkt' : `${treffer.length} Produkte`}</p>
      {treffer.some((p) => p.gruppe === 'innen') && <p className="hinweis">{ringana.hinweisInnen}</p>}
      {treffer.length > 0 ? (
        <div className="produkte">{treffer.map((p) => <Produkt key={p.slug} produkt={p} stufe="h2" />)}</div>
      ) : (
        <p className="leer-treffer">
          Dazu habe ich nichts gefunden.{' '}
          <button type="button" onClick={() => { setSuche(''); setGruppe('alle'); }}>Alle Produkte zeigen</button>
        </p>
      )}
    </>
  );
}
