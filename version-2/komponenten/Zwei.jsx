/** Zweistufige Überschrift: der erste Satz voll, der zweite zurückgenommen. */
export default function Zwei({ id, marke, eins, zwei, className = '' }) {
  return (
    <div className={`zwei ${className}`}>
      {marke && <p className="marke">{marke}</p>}
      <h2 id={id}>
        {eins} {zwei && <span>{zwei}</span>}
      </h2>
    </div>
  );
}
