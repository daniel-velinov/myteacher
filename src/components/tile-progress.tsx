import type { ReactNode } from "react";

export function TileProgress({ completed, total, label, action }: { completed: number; total: number; label: string; action?: ReactNode }) {
  const count = <span aria-hidden="true">{completed}/{total}</span>;
  return (
    <div className="tile-progress">
      {action ? <div className="tile-progress-label">{count}{action}</div> : count}
      <progress max={total} value={completed} aria-label={label} />
    </div>
  );
}
