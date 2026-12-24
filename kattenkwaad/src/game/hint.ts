import { blockedByCats, catCells } from './board.ts';
import { nextStep, type Step } from './solver.ts';
import { CROSS, EMPTY, type Puzzle } from './types.ts';

export type Hint =
  | { type: 'wrongCat'; cells: number[] }
  | { type: 'wrongCross'; cells: number[] }
  | { type: 'step'; step: Step };

/** Eerst fouten aanwijzen, anders de eenvoudigste volgende denkstap. */
export function getHint(puzzle: Puzzle, cells: readonly number[], autoCross: boolean): Hint | null {
  const answer = new Set(puzzle.solution.map((col, row) => row * puzzle.n + col));
  const cats = catCells(cells);

  const wrongCats = cats.filter((cell) => !answer.has(cell));
  if (wrongCats.length) return { type: 'wrongCat', cells: wrongCats };

  const wrongCrosses = cells.flatMap((state, cell) => (state === CROSS && answer.has(cell) ? [cell] : []));
  if (wrongCrosses.length) return { type: 'wrongCross', cells: wrongCrosses };

  const auto = autoCross ? blockedByCats(cells, puzzle) : new Set<number>();
  const open = new Set(cells.flatMap((state, cell) => (state === EMPTY && !auto.has(cell) ? [cell] : [])));
  const step = nextStep(puzzle, open, cats);
  return step && { type: 'step', step };
}
