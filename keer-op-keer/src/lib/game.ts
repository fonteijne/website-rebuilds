// Spelregels als pure functies, los van React. Bron: officiële spelregels (zie README).
import {
  CELLS,
  COLORS,
  COLOR_FIRST,
  COLOR_LATER,
  COLS,
  COL_FIRST,
  COL_LATER,
  JOKERS,
  LETTERS,
  MAX_JOKERS_PER_TURN,
  MAX_PER_TURN,
  NEIGHBORS,
  START_COL,
  STAR_PENALTY,
} from './board.ts';

/** Eén gespeelde beurt. Geen vakjes = gepast. */
export interface Turn {
  cells: number[];
  jokers: number[];
  /** Welk "Beurten"-vakje (0-2) deze beurt afstreepte, of null. */
  opening: number | null;
}

export interface Game {
  crossed: boolean[];
  jokers: boolean[];
  /** De keuze van de lopende beurt, nog niet bevestigd. */
  pending: number[];
  pendingJokers: number[];
  /** Hoge waarde al door een medespeler geclaimd. */
  colTaken: boolean[];
  colorTaken: boolean[];
  /** De eerste 3 worpen, waarin iedereen uit alle dobbelstenen kiest. */
  openings: boolean[];
  history: Turn[];
}

export interface Step {
  game: Game;
  error?: string;
}

export const newGame = (): Game => ({
  crossed: CELLS.map(() => false),
  jokers: Array(JOKERS).fill(false),
  pending: [],
  pendingJokers: [],
  colTaken: Array(COLS).fill(false),
  colorTaken: COLORS.map(() => false),
  openings: [false, false, false],
  history: [],
});

const anchored = (crossed: boolean[], i: number) =>
  CELLS[i].col === START_COL || NEIGHBORS[i].some((n) => crossed[n]);

/** Vakjes die nu aan de keuze toegevoegd mogen worden. */
export function canAdd({ crossed, pending }: Game, i: number): boolean {
  if (crossed[i] || pending.includes(i)) return false;
  if (!pending.length) return anchored(crossed, i);
  return (
    pending.length < MAX_PER_TURN &&
    CELLS[i].color === CELLS[pending[0]].color &&
    NEIGHBORS[i].some((n) => pending.includes(n))
  );
}

/** Grootste aaneengesloten deel dat nog aan een kruisje of kolom H vastzit. */
function largestValidPart(crossed: boolean[], cells: number[]): number[] {
  const left = new Set(cells);
  let best: number[] = [];
  for (const start of cells) {
    if (!left.delete(start)) continue;
    const part = [start];
    for (const i of part) for (const n of NEIGHBORS[i]) if (left.delete(n)) part.push(n);
    if (part.length > best.length && part.some((i) => anchored(crossed, i))) best = part;
  }
  return best;
}

export function toggleCell(game: Game, i: number): Step {
  if (isFinished(game)) return { game, error: 'Het spel is afgelopen.' };
  if (game.crossed[i]) return { game, error: 'Dit vakje is al afgestreept.' };
  if (game.pending.includes(i)) {
    const rest = game.pending.filter((p) => p !== i);
    return { game: { ...game, pending: largestValidPart(game.crossed, rest) } };
  }
  if (canAdd(game, i)) return { game: { ...game, pending: [...game.pending, i] } };

  const { pending, crossed } = game;
  const connects =
    pending.length > 0 &&
    CELLS[i].color === CELLS[pending[0]].color &&
    NEIGHBORS[i].some((n) => pending.includes(n));
  if (connects) return { game, error: `Maximaal ${MAX_PER_TURN} vakjes per beurt.` };
  // Tikken op een ander geldig beginvakje start een nieuwe keuze.
  if (anchored(crossed, i)) return { game: { ...game, pending: [i] } };
  if (pending.length)
    return { game, error: 'Vakjes moeten aansluiten en dezelfde kleur hebben.' };
  return {
    game,
    error: crossed.some(Boolean)
      ? 'Begin in kolom H of naast een kruisje.'
      : 'Je eerste beurt begint in kolom H.',
  };
}

export function toggleJoker(game: Game, i: number): Step {
  if (isFinished(game)) return { game, error: 'Het spel is afgelopen.' };
  if (game.jokers[i]) return { game, error: 'Deze joker is al gebruikt.' };
  if (game.pendingJokers.includes(i))
    return { game: { ...game, pendingJokers: game.pendingJokers.filter((j) => j !== i) } };
  if (game.pendingJokers.length >= MAX_JOKERS_PER_TURN)
    return { game, error: `Maximaal ${MAX_JOKERS_PER_TURN} jokers per beurt.` };
  return { game: { ...game, pendingJokers: [...game.pendingJokers, i] } };
}

const mark = (list: boolean[], on: number[], value: boolean) =>
  list.map((v, i) => (on.includes(i) ? value : v));

function play(game: Game, cells: number[], jokers: number[]): Game {
  const next = game.openings.indexOf(false);
  const opening = next === -1 ? null : next;
  return {
    ...game,
    crossed: mark(game.crossed, cells, true),
    jokers: mark(game.jokers, jokers, true),
    openings: opening === null ? game.openings : mark(game.openings, [opening], true),
    pending: [],
    pendingJokers: [],
    history: [...game.history, { cells, jokers, opening }],
  };
}

export function confirmTurn(game: Game): Step {
  if (!game.pending.length) return { game, error: 'Kies eerst vakjes om af te strepen.' };
  return { game: play(game, game.pending, game.pendingJokers) };
}

export function passTurn(game: Game): Step {
  if (isFinished(game)) return { game, error: 'Het spel is afgelopen.' };
  if (game.pending.length || game.pendingJokers.length)
    return { game, error: 'Maak eerst je keuze ongedaan om te passen.' };
  return { game: play(game, [], []) };
}

/** Eén stap terug: eerst de lopende keuze, daarna de laatste beurt (die weer open komt te staan). */
export function undo(game: Game): Game {
  if (game.pending.length || game.pendingJokers.length)
    return { ...game, pending: [], pendingJokers: [] };
  const last = game.history.at(-1);
  if (!last) return game;
  return {
    ...game,
    crossed: mark(game.crossed, last.cells, false),
    jokers: mark(game.jokers, last.jokers, false),
    openings:
      last.opening === null ? game.openings : mark(game.openings, [last.opening], false),
    pending: last.cells,
    pendingJokers: last.jokers,
    history: game.history.slice(0, -1),
  };
}

export const toggleAt = (list: boolean[], i: number) => list.map((v, j) => (j === i ? !v : v));

export const colComplete = (game: Game, col: number) =>
  CELLS.every((c) => c.col !== col || game.crossed[c.index]);

export const colorCount = (game: Game, color: number) =>
  CELLS.filter((c) => c.color === COLORS[color] && game.crossed[c.index]).length;

export const colorComplete = (game: Game, color: number) =>
  CELLS.every((c) => c.color !== COLORS[color] || game.crossed[c.index]);

/** Het spel eindigt zodra een speler zijn tweede kleur vol heeft. */
export const isFinished = (game: Game) =>
  COLORS.filter((_, i) => colorComplete(game, i)).length >= 2;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const colPoints = (game: Game, col: number) =>
  !colComplete(game, col) ? 0 : (game.colTaken[col] ? COL_LATER : COL_FIRST)[col];

export const colorPoints = (game: Game, color: number) =>
  !colorComplete(game, color) ? 0 : game.colorTaken[color] ? COLOR_LATER : COLOR_FIRST;

export function score(game: Game) {
  const bonus = sum(COLORS.map((_, i) => colorPoints(game, i)));
  const columns = sum(LETTERS.map((_, i) => colPoints(game, i)));
  const jokers = game.jokers.filter((used) => !used).length;
  const stars = STAR_PENALTY * CELLS.filter((c) => c.star && !game.crossed[c.index]).length;
  return { bonus, columns, jokers, stars, total: bonus + columns + jokers - stars };
}

const isBools = (v: unknown, n: number): v is boolean[] =>
  Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'boolean');
const isIndexes = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.every((x) => Number.isInteger(x) && x >= 0 && x < n);

/** Controleert opgeslagen data, zodat een kapotte opslag de app nooit laat crashen. */
export function isGame(v: unknown): v is Game {
  if (!v || typeof v !== 'object') return false;
  const g = v as Record<string, unknown>;
  return (
    isBools(g.crossed, CELLS.length) &&
    isBools(g.jokers, JOKERS) &&
    isBools(g.colTaken, COLS) &&
    isBools(g.colorTaken, COLORS.length) &&
    isBools(g.openings, 3) &&
    isIndexes(g.pending, CELLS.length) &&
    isIndexes(g.pendingJokers, JOKERS) &&
    Array.isArray(g.history) &&
    g.history.every(
      (t) =>
        t &&
        isIndexes(t.cells, CELLS.length) &&
        isIndexes(t.jokers, JOKERS) &&
        (t.opening === null || [0, 1, 2].includes(t.opening)),
    )
  );
}
