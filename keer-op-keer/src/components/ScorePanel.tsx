import type { ReactNode } from 'react';
import { score, type Game } from '../lib/game.ts';
import { Bang, StarIcon } from './Icons.tsx';

export const SCORE_KEYS = ['bonus', 'columns', 'jokers', 'stars', 'total'] as const;
export type ScoreKey = (typeof SCORE_KEYS)[number];
export type Manual = Record<ScoreKey, string>;

const ROWS: Record<ScoreKey, { sign: string; name: string; label: ReactNode }> = {
  bonus: {
    sign: '=',
    name: 'Kleurbonus',
    label: (
      <span className="bonus-logo">
        {[...'BONUS'].map((ch, i) => (
          <b key={ch} data-color={'gybro'[i]}>
            {ch}
          </b>
        ))}
      </span>
    ),
  },
  columns: { sign: '+', name: 'Kolommen A tot en met O', label: 'A-O' },
  jokers: {
    sign: '+',
    name: 'Ongebruikte jokers, 1 punt per stuk',
    label: (
      <>
        <span className="badge">
          <Bang />
        </span>
        (+1)
      </>
    ),
  },
  stars: {
    sign: '-',
    name: 'Open sterren, 2 minpunten per stuk',
    label: (
      <>
        <StarIcon solid />
        (-2)
      </>
    ),
  },
  total: { sign: '=', name: 'Totaal', label: 'TOTAAL' },
};

interface Props {
  game: Game;
  auto: boolean;
  manual: Manual;
  onManual: (key: ScoreKey, value: string) => void;
}

export function ScorePanel({ game, auto, manual, onManual }: Props) {
  const values = score(game);
  return (
    <section className="scores" aria-label="Score">
      {SCORE_KEYS.map((key) => {
        const { sign, name, label } = ROWS[key];
        return (
          <div className={`score-row ${key}`} key={key}>
            <span className="score-label" aria-hidden>
              {label}
            </span>
            <label className="tile score-box">
              <span className={`sign ${sign === '+' ? 'plus' : sign === '-' ? 'minus' : ''}`} aria-hidden>
                {sign}
              </span>
              {auto ? (
                <output aria-label={name}>{values[key]}</output>
              ) : (
                <input
                  aria-label={name}
                  // iOS heeft geen minteken op het cijfertoetsenbord; het totaal kan negatief zijn.
                  inputMode={key === 'total' ? 'text' : 'numeric'}
                  enterKeyHint="done"
                  autoComplete="off"
                  value={manual[key]}
                  onChange={(e) =>
                    onManual(key, e.target.value.match(key === 'total' ? /^-?\d{0,2}/ : /^\d{0,2}/)![0])
                  }
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                />
              )}
            </label>
          </div>
        );
      })}
    </section>
  );
}
