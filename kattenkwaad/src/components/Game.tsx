import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { hintText, TIERS, WIN_TITLES } from '../content.ts';
import { blockedByCats, catCells, conflicts, isSolved } from '../game/board.ts';
import { getHint, type Hint } from '../game/hint.ts';
import { loadPuzzle } from '../game/puzzles.ts';
import { CAT, CROSS, EMPTY, type CellState, type Puzzle } from '../game/types.ts';
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap.ts';
import { hrefFor, replaceRoute } from '../lib/route.ts';
import { getStore, update, useStore } from '../lib/store.ts';
import { Board } from './Board.tsx';
import type { DialogName } from './dialogs.tsx';
import { Icon } from './icons.tsx';

interface Play {
  cells: number[];
  past: number[][];
}

type Action =
  | { type: 'set'; cells: readonly number[]; state: CellState; keep?: boolean }
  | { type: 'undo' }
  | { type: 'reset' };

function reduce({ cells, past }: Play, action: Action): Play {
  if (action.type === 'undo') return past.length ? { cells: past.at(-1)!, past: past.slice(0, -1) } : { cells, past };
  const next = action.type === 'reset' ? cells.map(() => EMPTY) : [...cells];
  if (action.type === 'set') for (const cell of action.cells) next[cell] = action.state;
  if (next.every((state, cell) => state === cells[cell])) return { cells, past };
  // `keep`: vervolg van dezelfde sleep, dus geen nieuwe stap terug.
  return { cells: next, past: action.type === 'set' && action.keep ? past : [...past, cells] };
}

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const NONE: ReadonlySet<number> = new Set();

export function Game({ puzzle, onDialog }: { puzzle: Puzzle; onDialog: (name: DialogName) => void }) {
  const { tier, level, n } = puzzle;
  const { autoCross, clock } = useStore((store) => store.settings);
  const [saved] = useState(() => {
    const game = getStore().games[tier];
    return game?.puzzle.level === level ? game : null;
  });
  const [{ cells, past }, dispatch] = useReducer(reduce, { cells: saved?.cells ?? puzzle.regions.map(() => EMPTY), past: [] });
  const [hint, setHint] = useState<Hint | null>(null);
  const [seconds, setSeconds] = useState(saved?.seconds ?? 0);
  const scope = useRef<HTMLDivElement>(null);
  const nextLink = useRef<HTMLAnchorElement>(null);

  const solved = useMemo(() => isSolved(cells, puzzle), [cells, puzzle]);
  const angry = useMemo(() => conflicts(cells, puzzle), [cells, puzzle]);
  const auto = useMemo(() => (autoCross ? blockedByCats(cells, puzzle) : NONE), [autoCross, cells, puzzle]);
  const marks = useMemo(() => {
    if (!hint) return { because: NONE, targets: NONE };
    if (hint.type !== 'step') return { because: NONE, targets: new Set(hint.cells) };
    const { because, remove, place } = hint.step;
    return { because: new Set(because), targets: new Set(place === undefined ? remove : [place]) };
  }, [hint]);

  const play = useCallback((action: Action) => {
    setHint(null);
    dispatch(action);
  }, []);

  // De klok loopt alleen als het spel in beeld is.
  useEffect(() => {
    if (solved) return;
    const timer = setInterval(() => document.visibilityState === 'visible' && setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [solved]);

  useEffect(() => {
    update(({ games }) => ({ games: { ...games, [tier]: { puzzle, cells, seconds } } }));
  }, [tier, puzzle, cells, seconds]);

  useEffect(() => {
    void loadPuzzle(tier, level + 1);
    if (!solved) return;
    update(({ levels, games }) => ({
      games: { ...games, [tier]: undefined },
      levels: levels[tier] === level ? { ...levels, [tier]: level + 1 } : levels,
    }));
    nextLink.current?.focus({ preventScroll: true });
  }, [solved, tier, level]);

  useGSAP(
    () => {
      if (!solved) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline()
          .to('.cat', { y: '-38%', rotation: -8, duration: 0.2, ease: 'power2.out', stagger: { each: 0.07, yoyo: true, repeat: 1 } })
          .from('.win', { y: 24, opacity: 0, duration: 0.4, ease: 'back.out(1.6)' }, 0.25);
      });
    },
    { scope, dependencies: [solved] },
  );

  const onTap = (cell: number) => {
    const state = cells[cell];
    play({ type: 'set', cells: [cell], state: state === CAT ? EMPTY : state === CROSS || auto.has(cell) ? CAT : CROSS });
  };

  const applyHint = () => {
    if (!hint) return;
    if (hint.type !== 'step') play({ type: 'set', cells: hint.cells, state: EMPTY });
    else if (hint.step.place !== undefined) play({ type: 'set', cells: [hint.step.place], state: CAT });
    else play({ type: 'set', cells: hint.step.remove, state: CROSS });
  };

  const tierName = TIERS.find(({ id }) => id === tier)!.name;
  const placed = catCells(cells).length;

  return (
    <div ref={scope} className="game">
      <header className="game-head flex items-center gap-1">
        <a href="#/" className="icon-btn" aria-label="Terug naar het begin" onClick={(event) => { event.preventDefault(); replaceRoute('#/'); }}>
          <Icon name="back" />
        </a>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl leading-tight font-bold">{tierName} {level}</h1>
          <p className="text-sm leading-tight tabular-nums">
            {placed} van {n} katten{clock && <> · {formatTime(seconds)}</>}
          </p>
        </div>
        <button type="button" className="icon-btn" aria-label="Zo werkt het" onClick={() => onDialog('rules')}><Icon name="rules" /></button>
        <button type="button" className="icon-btn" aria-label="Instellingen" onClick={() => onDialog('settings')}><Icon name="settings" /></button>
      </header>

      <main className="contents">
        <div className="game-board">
          <Board
            grid={puzzle}
            cells={cells}
            auto={auto}
            angry={angry}
            because={marks.because}
            targets={marks.targets}
            solved={solved}
            onTap={onTap}
            onSet={(cell, state) => play({ type: 'set', cells: [cell], state })}
            onPaint={(list, state, first) => play({ type: 'set', cells: list, state, keep: !first })}
          />
        </div>

        <div className="game-panel">
          {solved ? (
            <section className="win card text-center">
              <h2 className="font-display text-3xl font-extrabold">{WIN_TITLES[level % WIN_TITLES.length]}</h2>
              <p className="mt-1 mb-4">Opgelost in {formatTime(seconds)}.</p>
              <a
                ref={nextLink}
                href={hrefFor(tier, level + 1)}
                className="btn btn-main w-full"
                onClick={(event) => { event.preventDefault(); replaceRoute(hrefFor(tier, level + 1)); }}
              >
                Volgend level
              </a>
            </section>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" className="btn btn-quiet" disabled={!past.length} onClick={() => play({ type: 'undo' })}><Icon name="undo" />Terug</button>
                <button type="button" className="btn btn-quiet" disabled={cells.every((state) => state === EMPTY)} onClick={() => play({ type: 'reset' })}><Icon name="reset" />Wissen</button>
                <button type="button" className="btn btn-quiet" aria-pressed={!!hint} onClick={() => setHint(hint ? null : getHint(puzzle, cells, autoCross))}><Icon name="hint" />Hint</button>
              </div>
              <div aria-live="polite" className="mt-3">
                {hint && (
                  <div className="card">
                    <p>{hintText(hint)}</p>
                    <button type="button" className="btn btn-main mt-3 w-full" onClick={applyHint}>
                      {hint.type === 'step' ? 'Zet voor mij' : 'Haal weg'}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
