import { clashes, colOf, rowOf, unitCells, type Grid } from './board.ts';
import type { Unit, UnitKind } from './types.ts';

/**
 * Zoekt alle oplossingen (tot `limit`) met backtracking, rij voor rij.
 * Geeft per oplossing de kolom van de kat per rij.
 */
export function findSolutions({ n, regions }: Grid, limit = 2): number[][] {
  const found: number[][] = [];
  const cols: number[] = [];
  // Gebieden waarvan rij r de laatste is, moeten dan een kat hebben.
  const lastRow = new Array<number>(n).fill(0);
  regions.forEach((region, cell) => (lastRow[region] = rowOf(cell, n)));
  const due = new Array<number>(n).fill(0);
  lastRow.forEach((row, region) => {
    for (let r = row; r < n; r++) due[r] |= 1 << region;
  });
  const place = (row: number, usedCols: number, usedRegions: number) => {
    if (row === n) {
      found.push([...cols]);
      return;
    }
    for (let col = 0; col < n && found.length < limit; col++) {
      const region = regions[row * n + col];
      if (usedCols & (1 << col) || usedRegions & (1 << region)) continue;
      if (row > 0 && Math.abs(cols[row - 1] - col) <= 1) continue;
      const nextRegions = usedRegions | (1 << region);
      if (due[row] & ~nextRegions) continue;
      cols[row] = col;
      place(row + 1, usedCols | (1 << col), nextRegions);
    }
    cols.length = row;
  };
  place(0, 0, 0);
  return found;
}

/**
 * Eén logische denkstap.
 * - blocked: een geplaatste kat sluit vakjes uit
 * - single:  een rij/kolom/gebied heeft nog maar één plek
 * - locked:  een gebied past alleen nog in één lijn, of andersom
 * - crowd:   een kat op deze vakjes zou een heel gebied/lijn blokkeren
 * - group:   k gebieden passen samen in precies k lijnen, of andersom
 */
export interface Step {
  type: 'blocked' | 'single' | 'locked' | 'crowd' | 'group';
  /** 1 = simpel ... 4 = pittig. */
  tech: 1 | 2 | 3 | 4;
  /** De eenheden waaruit de conclusie volgt. */
  from: Unit[];
  /** De eenheden waar vakjes afvallen (bij locked/group). */
  into: Unit[];
  /** De vakjes die de redenering dragen. */
  because: number[];
  place?: number;
  remove: number[];
}

function combinations(items: number[], size: number): number[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) =>
    combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]),
  );
}

const KINDS: UnitKind[] = ['region', 'row', 'col'];

/**
 * De eenvoudigste volgende denkstap, of null als er geen meer is.
 * `open` zijn vakjes waar nog een kat kan komen, `cats` de geplaatste katten.
 */
export function nextStep(grid: Grid, open: ReadonlySet<number>, cats: readonly number[]): Step | null {
  const { n, regions } = grid;

  for (const cat of cats) {
    const remove = [...open].filter((cell) => clashes(cat, cell, grid));
    if (remove.length) {
      return { type: 'blocked', tech: 1, from: [], into: [], because: [cat], remove };
    }
  }

  const indexIn = (kind: UnitKind, cell: number) =>
    kind === 'row' ? rowOf(cell, n) : kind === 'col' ? colOf(cell, n) : regions[cell];

  // Per soort: de eenheden die nog een kat missen, met hun open vakjes.
  const todo = {} as Record<UnitKind, Map<number, number[]>>;
  for (const kind of KINDS) {
    todo[kind] = new Map();
    const done = new Set(cats.map((cat) => indexIn(kind, cat)));
    for (let index = 0; index < n; index++) {
      if (!done.has(index)) {
        todo[kind].set(
          index,
          unitCells({ kind, index }, grid).filter((cell) => open.has(cell)),
        );
      }
    }
  }

  for (const kind of KINDS) {
    for (const [index, cells] of todo[kind]) {
      if (cells.length === 1) {
        return {
          type: 'single', tech: 1, from: [{ kind, index }], into: [],
          because: cells, place: cells[0], remove: [],
        };
      }
    }
  }

  // k eenheden waarvan alle open vakjes in k eenheden van een andere soort liggen.
  const groupStep = (size: number): Step | null => {
    const pairs: [UnitKind, UnitKind][] = [
      ['region', 'row'], ['region', 'col'], ['row', 'region'], ['col', 'region'],
    ];
    for (const [kind, other] of pairs) {
      const small = [...todo[kind]].filter(
        ([, cells]) => new Set(cells.map((cell) => indexIn(other, cell))).size <= size,
      );
      for (const group of combinations(small.map(([index]) => index), size)) {
        const because = group.flatMap((index) => todo[kind].get(index)!);
        const targets = new Set(because.map((cell) => indexIn(other, cell)));
        if (targets.size !== size) continue;
        const remove = [...targets]
          .flatMap((index) => todo[other].get(index) ?? [])
          .filter((cell) => !group.includes(indexIn(kind, cell)));
        if (!remove.length) continue;
        return {
          type: size === 1 ? 'locked' : 'group',
          tech: size === 1 ? 2 : size === 2 ? 3 : 4,
          from: group.map((index) => ({ kind, index })),
          into: [...targets].sort((a, b) => a - b).map((index) => ({ kind: other, index })),
          because,
          remove,
        };
      }
    }
    return null;
  };

  const locked = groupStep(1);
  if (locked) return locked;

  for (const kind of KINDS) {
    for (const [index, cells] of todo[kind]) {
      if (!cells.length) continue;
      const remove = [...open].filter(
        (cell) => !cells.includes(cell) && cells.every((other) => clashes(cell, other, grid)),
      );
      if (remove.length) {
        return { type: 'crowd', tech: 2, from: [{ kind, index }], into: [], because: cells, remove };
      }
    }
  }

  for (let size = 2; size < todo.region.size; size++) {
    const group = groupStep(size);
    if (group) return group;
  }
  return null;
}

export interface Analysis {
  solved: boolean;
  /** Zwaarste techniek die nodig was. */
  maxTech: number;
  /** Aantal stappen per techniek. */
  counts: [number, number, number, number];
}

/** Lost op zoals een mens dat doet: alleen met logische stappen, zonder gokken. */
export function analyse(grid: Grid, techLimit = 4): Analysis {
  const open = new Set(grid.regions.map((_, cell) => cell));
  const cats: number[] = [];
  const counts: Analysis['counts'] = [0, 0, 0, 0];
  let maxTech = 0;
  while (cats.length < grid.n) {
    const step = nextStep(grid, open, cats);
    if (!step || step.tech > techLimit) return { solved: false, maxTech, counts };
    counts[step.tech - 1]++;
    maxTech = Math.max(maxTech, step.tech);
    if (step.place !== undefined) {
      cats.push(step.place);
      open.delete(step.place);
    }
    step.remove.forEach((cell) => open.delete(cell));
  }
  return { solved: true, maxTech, counts };
}
