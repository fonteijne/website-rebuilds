import { CAT, type Unit } from './types.ts';

export interface Grid {
  n: number;
  regions: number[];
}

export const rowOf = (cell: number, n: number) => Math.floor(cell / n);
export const colOf = (cell: number, n: number) => cell % n;

export function touches(a: number, b: number, n: number): boolean {
  return (
    a !== b &&
    Math.abs(rowOf(a, n) - rowOf(b, n)) <= 1 &&
    Math.abs(colOf(a, n) - colOf(b, n)) <= 1
  );
}

/** Mogen twee katten niet samen op vakje a en b staan? */
export function clashes(a: number, b: number, { n, regions }: Grid): boolean {
  if (a === b) return false;
  return (
    rowOf(a, n) === rowOf(b, n) ||
    colOf(a, n) === colOf(b, n) ||
    regions[a] === regions[b] ||
    touches(a, b, n)
  );
}

export function unitCells({ kind, index }: Unit, { n, regions }: Grid): number[] {
  const cells: number[] = [];
  for (let cell = 0; cell < n * n; cell++) {
    const own = kind === 'row' ? rowOf(cell, n) : kind === 'col' ? colOf(cell, n) : regions[cell];
    if (own === index) cells.push(cell);
  }
  return cells;
}

export function catCells(cells: readonly number[]): number[] {
  const cats: number[] = [];
  cells.forEach((state, cell) => state === CAT && cats.push(cell));
  return cats;
}

/** Alle katten die met een andere kat in conflict zijn. */
export function conflicts(cells: readonly number[], grid: Grid): Set<number> {
  const cats = catCells(cells);
  const bad = new Set<number>();
  for (const a of cats) for (const b of cats) if (clashes(a, b, grid)) bad.add(a).add(b);
  return bad;
}

/** Vakjes die al door een geplaatste kat zijn uitgesloten. */
export function blockedByCats(cells: readonly number[], grid: Grid): Set<number> {
  const cats = catCells(cells);
  const blocked = new Set<number>();
  cells.forEach((state, cell) => {
    if (state !== CAT && cats.some((cat) => clashes(cat, cell, grid))) blocked.add(cell);
  });
  return blocked;
}

export function isSolved(cells: readonly number[], grid: Grid): boolean {
  return catCells(cells).length === grid.n && conflicts(cells, grid).size === 0;
}
