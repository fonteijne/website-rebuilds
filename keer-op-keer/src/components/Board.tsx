import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  CELLS,
  COLOR_NAMES,
  COLS,
  COL_FIRST,
  COL_LATER,
  LETTERS,
  ROWS,
  START_COL,
} from '../lib/board.ts';
import { canAdd, colComplete, type Game } from '../lib/game.ts';
import { CrossMark, StarIcon } from './Icons.tsx';
import { PointTile } from './PointTile.tsx';

interface Props {
  game: Game;
  portrait: boolean;
  shake: { cell: number; key: number } | null;
  onCell: (i: number) => void;
  onClaim: (col: number) => void;
}

const place = (c: number, r: number) => ({ '--c': c, '--r': r }) as CSSProperties;

export function Board({ game, portrait, shake, onCell, onClaim }: Props) {
  // Eén tabstop voor het hele bord; met de pijltjestoetsen loop je door de vakjes.
  const [focus, setFocus] = useState(START_COL);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const [dc, dr] = portrait ? [step[1], step[0]] : step; // staand is het bord gekanteld
    const { col, row } = CELLS[focus];
    const c = Math.min(COLS - 1, Math.max(0, col + dc));
    const r = Math.min(ROWS - 1, Math.max(0, row + dr));
    const next = r * COLS + c;
    setFocus(next);
    e.currentTarget.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
  };

  return (
    <section className="board" aria-label="Speelbord">
      {LETTERS.map((letter, c) => (
        <div
          key={letter}
          className={`tile letter ${c === START_COL ? 'start' : ''} ${colComplete(game, c) ? 'full' : ''}`}
          style={place(c, 0)}
          aria-hidden
        >
          {letter}
        </div>
      ))}

      <div role="group" aria-label="Vakjes, navigeer met de pijltjestoetsen" onKeyDown={onKeyDown}>
        {CELLS.map(({ index, col, row, color, star }) => {
          const crossed = game.crossed[index];
          const pending = game.pending.includes(index);
          const dim = game.pending.length > 0 && !pending && !crossed && !canAdd(game, index);
          const shaking = shake?.cell === index;
          const state = crossed ? ', afgestreept' : pending ? ', gekozen' : '';
          return (
            <button
              key={index}
              type="button"
              data-cell={index}
              data-color={color}
              tabIndex={focus === index ? 0 : -1}
              className={[
                'tile cell',
                col === START_COL && 'start',
                crossed && 'crossed',
                pending && 'pending',
                dim && 'dim',
              ]
                .filter(Boolean)
                .join(' ')}
              style={place(col, row)}
              aria-pressed={crossed || pending}
              aria-label={`${LETTERS[col]}${row + 1} ${COLOR_NAMES[color]}${star ? ' met ster' : ''}${state}`}
              onFocus={() => setFocus(index)}
              onClick={() => onCell(index)}
            >
              <span key={shaking ? shake.key : 0} className={`face ${shaking ? 'shake' : ''}`}>
                {star ? <StarIcon /> : <i className="dot" />}
                {(crossed || pending) && <CrossMark />}
              </span>
            </button>
          );
        })}
      </div>

      {LETTERS.map((letter, c) => (
        <PointTile
          key={letter}
          className={`col-points ${c === START_COL ? 'start' : ''}`}
          style={place(c, 0)}
          name={`Kolom ${letter}`}
          first={COL_FIRST[c]}
          later={COL_LATER[c]}
          complete={colComplete(game, c)}
          taken={game.colTaken[c]}
          onToggle={() => onClaim(c)}
        />
      ))}
    </section>
  );
}
