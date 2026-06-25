export function Stars({ rating }: { rating: number }) {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  if (r === 0) return <span className="stars stars-empty">Not yet rated</span>;
  return (
    <span className="stars" title={`${r} / 5`} aria-label={`Rated ${r} out of 5`}>
      {"★".repeat(r)}
      <span className="stars-dim">{"★".repeat(5 - r)}</span>
    </span>
  );
}
