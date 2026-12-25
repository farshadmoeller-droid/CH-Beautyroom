export default function Pfeile({ zurueck, weiter, was, amAnfang = false, amEnde = false }) {
  return (
    <div className="pfeile">
      <button type="button" className="rund" onClick={zurueck} disabled={amAnfang}>
        <span className="nur-sr">Vorherige {was}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg>
      </button>
      <button type="button" className="rund" onClick={weiter} disabled={amEnde}>
        <span className="nur-sr">Nächste {was}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5" /></svg>
      </button>
    </div>
  );
}
