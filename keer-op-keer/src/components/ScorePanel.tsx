import type { ReactNode } from 'react';
import { score, type Game } from '../lib/game.ts';
import { Bang, StarIcon } from './Icons.tsx';

const SCORE_KEYS = ['bonus', 'columns', 'jokers', 'stars', 'total'] as const;
type ScoreKey = (typeof SCORE_KEYS)[number];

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
  /** Uit = privacymodus: medespelers naast je zien geen punten. */
  visible: boolean;
}

const Hidden = () => (
  <>
    <span aria-hidden>••</span>
    <span className="sr-only">verborgen</span>
  </>
);

export function ScorePanel({ game, visible }: Props) {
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
            <div className="tile score-box">
              <span className={`sign ${sign === '+' ? 'plus' : sign === '-' ? 'minus' : ''}`} aria-hidden>
                {sign}
              </span>
              <output aria-label={name}>{visible ? values[key] : <Hidden />}</output>
            </div>
          </div>
        );
      })}
    </section>
  );
}
