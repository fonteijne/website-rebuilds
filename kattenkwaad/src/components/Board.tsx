import { memo, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { REGION_NAMES } from '../content.ts';
import { colOf, rowOf, type Grid } from '../game/board.ts';
import { CAT, CROSS, EMPTY, type CellState } from '../game/types.ts';
import { Cat, type Mood } from './Cat.tsx';

/** Automatisch kruisje: verschijnt als een golf vanuit de kat die net is neergezet. */
function AutoCross({ cell, n, origin }: { cell: number; n: number; origin: RefObject<number | null> }) {
  // Eenmalig bepaald bij het verschijnen, zodat een latere kat de animatie niet opnieuw start.
  const [delay] = useState(() =>
    origin.current === null
      ? 0
      : Math.max(Math.abs(rowOf(cell, n) - rowOf(origin.current, n)), Math.abs(colOf(cell, n) - colOf(origin.current, n))) * 38,
  );
  return (
    <svg viewBox="0 0 20 20" className="cross cross-auto" style={{ animationDelay: `${delay}ms` }} aria-hidden="true">
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

interface CellProps {
  cell: number;
  n: number;
  region: number;
  state: number;
  auto: boolean;
  mood: Mood;
  mark?: 'because' | 'target';
  active: boolean;
  origin: RefObject<number | null>;
}

const Cell = memo(function Cell({ cell, n, region, state, auto, mood, mark, active, origin }: CellProps) {
  const content =
    state === CAT ? (mood === 'angry' ? 'kat, in conflict' : 'kat') : state === CROSS || auto ? 'kruisje' : 'leeg';
  return (
    <button
      type="button"
      role="gridcell"
      data-cell={cell}
      data-region={region}
      data-mark={mark}
      data-angry={state === CAT && mood === 'angry' ? '' : undefined}
      tabIndex={active ? 0 : -1}
      aria-label={`Rij ${rowOf(cell, n) + 1}, kolom ${colOf(cell, n) + 1}, ${REGION_NAMES[region]} gebied: ${content}${mark === 'target' ? ', gemarkeerd door hint' : mark === 'because' ? ', reden van de hint' : ''}`}
      className="cell"
    >
      {state === CAT ? (
        <span className="cat"><Cat coat={region} mood={mood} /></span>
      ) : state === CROSS ? (
        <svg viewBox="0 0 20 20" className="cross" aria-hidden="true">
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      ) : auto ? (
        <AutoCross cell={cell} n={n} origin={origin} />
      ) : null}
    </button>
  );
});

/** Dunne lijnen tussen vakjes, dikke lijnen tussen gebieden, als één SVG-laag. */
function borders({ n, regions }: Grid) {
  let thin = '';
  let thick = '';
  for (let cell = 0; cell < n * n; cell++) {
    const row = rowOf(cell, n);
    const col = colOf(cell, n);
    if (col < n - 1) {
      const line = `M${col + 1} ${row}v1`;
      if (regions[cell] === regions[cell + 1]) thin += line;
      else thick += line;
    }
    if (row < n - 1) {
      const line = `M${col} ${row + 1}h1`;
      if (regions[cell] === regions[cell + n]) thin += line;
      else thick += line;
    }
  }
  return { thin, thick };
}

export interface BoardProps {
  grid: Grid;
  cells: readonly number[];
  auto: ReadonlySet<number>;
  angry: ReadonlySet<number>;
  because: ReadonlySet<number>;
  targets: ReadonlySet<number>;
  solved: boolean;
  /** Het vakje waar net een kat is neergezet. */
  origin: RefObject<number | null>;
  onTap: (cell: number) => void;
  onSet: (cell: number, state: CellState) => void;
  /** Sleep: `first` markeert het begin, zodat één sleep één stap terug is. */
  onPaint: (cells: number[], state: CellState, first: boolean) => void;
}

interface Drag {
  id: number;
  start: number;
  x: number;
  y: number;
  paint: CellState | null;
  moved: boolean;
  first: boolean;
}

export function Board({ grid, cells, auto, angry, because, targets, solved, origin, onTap, onSet, onPaint }: BoardProps) {
  const { n, regions } = grid;
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [active, setActive] = useState(0);
  const { thin, thick } = useMemo(() => borders(grid), [grid]);

  // Zonder dit ziet Chrome een snelle veeg als scrollbeweging en slikt het de eerstvolgende tik op een knop in.
  // React koppelt touchmove passief, dus hier zelf koppelen.
  useEffect(() => {
    const element = board.current!;
    const stop = (event: TouchEvent) => event.preventDefault();
    element.addEventListener('touchmove', stop, { passive: false });
    return () => element.removeEventListener('touchmove', stop);
  }, []);

  const cellAt = (x: number, y: number): number => {
    const box = board.current!.getBoundingClientRect();
    const col = Math.floor(((x - box.left) / box.width) * n);
    const row = Math.floor(((y - box.top) / box.height) * n);
    return row < 0 || col < 0 || row >= n || col >= n ? -1 : row * n + col;
  };

  const onPointerDown = (event: PointerEvent) => {
    if (solved || event.button !== 0) return;
    const start = cellAt(event.clientX, event.clientY);
    if (start < 0) return;
    if (drag.current) {
      if (drag.current.moved) return;
      // Tikken met twee duimen: rond de eerste tik af voordat de tweede begint.
      onTap(drag.current.start);
    }
    board.current!.setPointerCapture(event.pointerId);
    const state = cells[start];
    drag.current = {
      id: event.pointerId,
      start,
      x: event.clientX,
      y: event.clientY,
      paint: state === CAT ? null : state === CROSS ? EMPTY : CROSS,
      moved: false,
      first: true,
    };
    setActive(start);
  };

  const onPointerMove = (event: PointerEvent) => {
    const now = drag.current;
    if (!now || now.id !== event.pointerId) return;
    // Vul tussenliggende vakjes in: bij snel vegen slaat de browser posities over.
    const { width } = board.current!.getBoundingClientRect();
    const steps = Math.ceil(Math.hypot(event.clientX - now.x, event.clientY - now.y) / (width / n / 3)) || 1;
    const passed = new Set<number>();
    for (let i = 0; i <= steps; i++) {
      const cell = cellAt(now.x + ((event.clientX - now.x) * i) / steps, now.y + ((event.clientY - now.y) * i) / steps);
      if (cell >= 0) passed.add(cell);
    }
    now.x = event.clientX;
    now.y = event.clientY;
    if (!now.moved && [...passed].every((cell) => cell === now.start)) return;
    if (!now.moved) passed.add(now.start);
    now.moved = true;
    if (now.paint === null) return;
    const from = now.paint === CROSS ? EMPTY : CROSS;
    const changed = [...passed].filter((cell) => cells[cell] === from && !(from === EMPTY && auto.has(cell)));
    if (!changed.length) return;
    onPaint(changed, now.paint, now.first);
    now.first = false;
  };

  const onPointerUp = (event: PointerEvent) => {
    const now = drag.current;
    if (!now || now.id !== event.pointerId) return;
    drag.current = null;
    if (!now.moved && cellAt(event.clientX, event.clientY) === now.start) onTap(now.start);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const row = rowOf(active, n);
    const col = colOf(active, n);
    const to: Record<string, number> = {
      ArrowUp: row > 0 ? active - n : active,
      ArrowDown: row < n - 1 ? active + n : active,
      ArrowLeft: col > 0 ? active - 1 : active,
      ArrowRight: col < n - 1 ? active + 1 : active,
      Home: row * n,
      End: row * n + n - 1,
    };
    if (event.key in to) {
      event.preventDefault();
      setActive(to[event.key]);
      board.current!.querySelector<HTMLElement>(`[data-cell="${to[event.key]}"]`)?.focus();
      return;
    }
    if (solved || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'x') onSet(active, cells[active] === CROSS ? EMPTY : CROSS);
    else if (key === 'k') onSet(active, cells[active] === CAT ? EMPTY : CAT);
    else if (key === 'backspace' || key === 'delete') onSet(active, EMPTY);
  };

  return (
    <div className="board-frame">
      <div
        ref={board}
        role="grid"
        aria-label={`Speelbord van ${n} bij ${n}. Pijltjes om te bewegen, spatie om te wisselen, K voor een kat, X voor een kruisje.`}
        className="board"
        style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
        data-solved={solved || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          const { cell } = (event.target as HTMLElement).dataset;
          if (cell !== undefined) setActive(Number(cell));
        }}
        // Toetsenbord en schermlezers geven een klik zonder aanwijzer (detail 0).
        onClick={(event) => {
          const cell = (event.target as Element).closest<HTMLElement>('[data-cell]')?.dataset.cell;
          if (event.detail === 0 && cell !== undefined && !solved) onTap(Number(cell));
        }}
      >
        {Array.from({ length: n }, (_, row) => (
          <div role="row" className="contents" key={row}>
            {Array.from({ length: n }, (_, col) => {
              const cell = row * n + col;
              return (
                <Cell
                  key={cell}
                  cell={cell}
                  n={n}
                  region={regions[cell]}
                  state={cells[cell]}
                  auto={auto.has(cell)}
                  mood={solved ? 'happy' : angry.has(cell) ? 'angry' : 'smug'}
                  mark={targets.has(cell) ? 'target' : because.has(cell) ? 'because' : undefined}
                  active={cell === active}
                  origin={origin}
                />
              );
            })}
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${n} ${n}`} className="lines" aria-hidden="true">
        <path d={thin} className="thin" />
        <path d={thick} className="thick" />
      </svg>
    </div>
  );
}
