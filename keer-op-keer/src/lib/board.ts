// Het scoreblad: kleuren, sterren en puntenwaarden (overgenomen van het originele blok).

export type Color = 'g' | 'y' | 'b' | 'r' | 'o';

export const COLORS: Color[] = ['g', 'y', 'b', 'r', 'o'];
export const COLOR_NAMES: Record<Color, string> = {
  g: 'groen',
  y: 'geel',
  b: 'blauw',
  r: 'rood',
  o: 'oranje',
};

export const COLS = 15;
export const ROWS = 7;
export const START_COL = 7; // kolom H
export const LETTERS = 'ABCDEFGHIJKLMNO'.split('');

// Hoofdletter = vakje met ster.
const LAYOUT = [
  'gggyyyyGbbbOyyy',
  'ogYgYyoorBboogg',
  'BgrgggGrrryyogg',
  'brrgoObbggyyoRb',
  'roooorbbooorrrr',
  'rBbRrrryYoRbbbO',
  'yybbbbryyyggGoo',
].join('');

export const CELLS = [...LAYOUT].map((ch, index) => ({
  index,
  col: index % COLS,
  row: Math.floor(index / COLS),
  color: ch.toLowerCase() as Color,
  star: ch !== ch.toLowerCase(),
}));

export const COL_FIRST = [5, 3, 3, 3, 2, 2, 2, 1, 2, 2, 2, 3, 3, 3, 5];
export const COL_LATER = [3, 2, 2, 2, 1, 1, 1, 0, 1, 1, 1, 2, 2, 2, 3];
export const COLOR_FIRST = 5;
export const COLOR_LATER = 3;
export const JOKERS = 8;
export const STAR_PENALTY = 2;
export const MAX_PER_TURN = 5;
export const MAX_JOKERS_PER_TURN = 2;

/** Horizontale en verticale buren; diagonaal telt niet. */
export const NEIGHBORS: number[][] = CELLS.map(({ index, col, row }) => {
  const out: number[] = [];
  if (row > 0) out.push(index - COLS);
  if (row < ROWS - 1) out.push(index + COLS);
  if (col > 0) out.push(index - 1);
  if (col < COLS - 1) out.push(index + 1);
  return out;
});
