'use client';

import { FARBEN, setze, useStand } from '~/lib/zustand';

/** Tag und Nacht, Farbe der Bühne, Bewegung anhalten. */
export default function Leiste() {
  const { farbe, nacht, pause, ruhig } = useStand();
  return (
    <div className="leiste">
      <div className="glas" role="group" aria-label="Licht">
        <button type="button" className="wahl" aria-pressed={!nacht} onClick={() => setze({ nacht: false })}>
          <span className="nur-sr">Tag</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor" /><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7" /></svg>
        </button>
        <button type="button" className="wahl" aria-pressed={nacht} onClick={() => setze({ nacht: true })}>
          <span className="nur-sr">Nacht</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z" fill="currentColor" stroke="none" /></svg>
        </button>
      </div>
      <div className="glas" role="group" aria-label="Farbe der Seite">
        {FARBEN.map((f) => (
          <button key={f.id} type="button" className="farbe" style={{ '--punkt': f.punkt }} aria-pressed={farbe === f.id} onClick={() => setze({ farbe: f.id })}>
            <span className="nur-sr">{f.name}</span>
          </button>
        ))}
      </div>
      {!ruhig && (
        <div className="glas">
          <button type="button" className="wahl" aria-pressed={pause} onClick={() => setze({ pause: !pause })}>
            <span className="nur-sr">Bewegung anhalten</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {pause ? <path d="M8 5.5v13l10-6.5z" fill="currentColor" /> : <path d="M9 6v12M15 6v12" strokeWidth="2.6" />}
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
