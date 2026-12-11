export function TileProgress({ completed, total, label }: { completed: number; total: number; label: string }) {
  return (
    <div className="tile-progress">
      <span aria-hidden="true">{completed}/{total}</span>
      <progress max={total} value={completed} aria-label={label} />
    </div>
  );
}
