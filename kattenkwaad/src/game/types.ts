export type TierId = 'makkelijk' | 'gemiddeld' | 'lastig' | 'duivels';

export interface Puzzle {
  tier: TierId;
  level: number;
  /** Formaat: n x n vakjes, n gebieden, n katten. */
  n: number;
  /** Gebied (0..n-1) per vakje, rij voor rij. */
  regions: number[];
  /** Kolom van de kat per rij. */
  solution: number[];
}

export type UnitKind = 'row' | 'col' | 'region';
export interface Unit {
  kind: UnitKind;
  index: number;
}

/** Leeg, kruisje of kat. */
export const EMPTY = 0;
export const CROSS = 1;
export const CAT = 2;
export type CellState = 0 | 1 | 2;
