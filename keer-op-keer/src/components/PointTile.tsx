import type { CSSProperties } from 'react';

interface Props {
  className: string;
  style?: CSSProperties;
  name: string;
  first: number;
  later: number;
  complete: boolean;
  taken: boolean;
  color?: string;
  onToggle: () => void;
}

/**
 * Hoge en lage waarde van een kolom of kleur. Tik op de hoge waarde als een medespeler
 * hem als eerste heeft; de behaalde waarde wordt vanzelf omcirkeld.
 */
export function PointTile(p: Props) {
  return (
    <div className={p.className} style={p.style}>
      <button
        type="button"
        data-color={p.color}
        className={`tile first ${p.taken ? 'struck' : ''} ${p.complete && !p.taken ? 'earned' : ''}`}
        aria-pressed={p.taken}
        aria-label={`${p.name}: ${p.first} punten voor de eerste, door medespeler geclaimd${p.complete && !p.taken ? ' (nu door jou behaald)' : ''}`}
        onClick={p.onToggle}
      >
        <span>{p.first}</span>
      </button>
      <div
        data-color={p.color}
        className={`tile later ${p.complete && p.taken ? 'earned' : ''}`}
        role="img"
        aria-label={`${p.name}: ${p.later} punten voor latere spelers${p.complete && p.taken ? ', door jou behaald' : ''}`}
      >
        <span>{p.later}</span>
      </div>
    </div>
  );
}
