import { colOf, rowOf } from './board.ts';
import { analyse, findSolutions, type Analysis } from './solver.ts';
import type { Puzzle, TierId } from './types.ts';

/**
 * LET OP: elk level volgt volledig uit `${tier}:${level}`. Wijzig je iets aan de
 * generator, de solver of deze tabel, dan veranderen alle levels. De test
 * "levels blijven gelijk" slaat dan alarm.
 */
interface Tier {
  n: number;
  techLimit: number;
  /** Gebieden van één vakje geven direct een kat weg; houd ze schaars. */
  maxGifts: number;
  accept: (a: Analysis) => boolean;
}

const TIERS: Record<TierId, Tier> = {
  makkelijk: { n: 6, techLimit: 2, maxGifts: 2, accept: () => true },
  gemiddeld: { n: 7, techLimit: 3, maxGifts: 1, accept: ({ counts }) => counts[1] >= 3 },
  lastig: { n: 8, techLimit: 3, maxGifts: 1, accept: ({ counts }) => counts[2] >= 1 },
  duivels: { n: 9, techLimit: 4, maxGifts: 1, accept: ({ counts }) => counts[3] >= 1 || counts[2] >= 3 },
};

type Random = () => number;

/** Kleine, deterministische randomgenerator (FNV-1a hash + mulberry32). */
export function seededRandom(seed: string): Random {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];

function shuffled<T>(items: readonly T[], random: Random): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function neighbours(cell: number, n: number): number[] {
  const list: number[] = [];
  if (rowOf(cell, n) > 0) list.push(cell - n);
  if (rowOf(cell, n) < n - 1) list.push(cell + n);
  if (colOf(cell, n) > 0) list.push(cell - 1);
  if (colOf(cell, n) < n - 1) list.push(cell + 1);
  return list;
}

export function isConnected(cells: readonly number[], n: number): boolean {
  if (!cells.length) return false;
  const left = new Set(cells);
  const queue = [cells[0]];
  left.delete(cells[0]);
  while (queue.length) {
    for (const next of neighbours(queue.pop()!, n)) if (left.delete(next)) queue.push(next);
  }
  return left.size === 0;
}

/** Een willekeurige geldige opstelling: één kat per rij en kolom, geen buren. */
function randomSolution(n: number, random: Random): number[] {
  const cols: number[] = [];
  const place = (row: number): boolean => {
    if (row === n) return true;
    for (const col of shuffled([...Array(n).keys()], random)) {
      if (cols.includes(col) || (row > 0 && Math.abs(cols[row - 1] - col) <= 1)) continue;
      cols.push(col);
      if (place(row + 1)) return true;
      cols.pop();
    }
    return false;
  };
  place(0);
  return cols;
}

/** Laat rond elke kat een gebied groeien tot het bord vol is. */
function growRegions(solution: number[], random: Random): number[] {
  const n = solution.length;
  const regions = new Array<number>(n * n).fill(-1);
  solution.forEach((col, row) => (regions[row * n + col] = row));
  // Ongelijke groeisnelheid geeft een mix van kleine en grote gebieden.
  const speed = solution.map(() => 0.15 + random());
  let left = n * n - n;
  while (left > 0) {
    const cell = Math.floor(random() * n * n);
    if (regions[cell] < 0) continue;
    if (random() > speed[regions[cell]]) continue;
    const free = neighbours(cell, n).filter((next) => regions[next] < 0);
    if (!free.length) continue;
    regions[pick(free, random)] = regions[cell];
    left--;
  }
  return regions;
}

/**
 * Schuift grenzen tot alleen `solution` overblijft: elke andere oplossing gaat
 * stuk door één van haar vakjes aan een buurgebied te geven.
 */
function makeUnique(regions: number[], solution: number[], random: Random): boolean {
  const n = solution.length;
  for (let round = 0; round < 60; round++) {
    const other = findSolutions({ n, regions }, 2).find((s) => s.some((col, row) => col !== solution[row]));
    if (!other) return true;
    const moves: [number, number][] = [];
    other.forEach((col, row) => {
      if (col === solution[row]) return;
      const cell = row * n + col;
      const own = regions[cell];
      const rest = regions.flatMap((region, i) => (region === own && i !== cell ? [i] : []));
      if (!isConnected(rest, n)) return;
      for (const next of neighbours(cell, n)) if (regions[next] !== own) moves.push([cell, regions[next]]);
    });
    if (!moves.length) return false;
    const [cell, region] = pick(moves, random);
    regions[cell] = region;
  }
  return false;
}

export function generate(tier: TierId, level: number): Puzzle {
  const { n, techLimit, maxGifts, accept } = TIERS[tier];
  const random = seededRandom(`${tier}:${level}`);
  for (;;) {
    const solution = randomSolution(n, random);
    const regions = growRegions(solution, random);
    if (!makeUnique(regions, solution, random)) continue;
    const sizes = new Array<number>(n).fill(0);
    regions.forEach((region) => sizes[region]++);
    if (sizes.filter((size) => size === 1).length > maxGifts) continue;
    const analysis = analyse({ n, regions }, techLimit);
    if (!analysis.solved || !accept(analysis)) continue;
    // Husselen, zodat de kleur niets over de rij verklapt.
    const names = shuffled([...Array(n).keys()], random);
    return { tier, level, n, regions: regions.map((region) => names[region]), solution };
  }
}
