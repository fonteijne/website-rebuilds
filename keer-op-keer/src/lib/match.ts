// Samen spelen: afleiden wie wat als eerste had. Elke beurt hoort bij één worp, dus het beurtnummer
// bepaalt de volgorde. Wie in dezelfde worp klaar is, krijgt dezelfde (hoge) waarde.
import {
  CELLS,
  COLORS,
  COLOR_FIRST,
  COLOR_LATER,
  COLS,
  COL_FIRST,
  COL_LATER,
  STAR_PENALTY,
} from './board.ts';
import type { Game } from './game.ts';

export interface PlayerState {
  /** Volgnummer van het spel binnen de kamer. */
  game: number;
  /** Aantal gespeelde beurten (= worpen). */
  turns: number;
  /** Per kolom en kleur: in welke beurt (vanaf 0) hij vol raakte. */
  cols: (number | null)[];
  colors: (number | null)[];
  /** Restpunten, pas gedeeld als het spel voorbij is. */
  final: { jokers: number; stars: number } | null;
}
export interface Player extends PlayerState {
  id: string;
  name: string;
  joined: number;
  /** Stand uit het vorige spel, voor wie daar nog in zit. */
  prev?: PlayerState;
  /** Heeft de kamer verlaten; wat hij vol had, blijft tellen. */
  gone?: boolean;
}

/** De stand van een speler in een bepaald spel, ook als hij zelf al een spel verder is. */
export const inGameState = (p: Player, game: number): Player | null =>
  p.game === game ? p : p.prev?.game === game ? { ...p, ...p.prev } : null;

/** Wie er gooit: om de beurt op volgorde van binnenkomst. Vertrokken spelers slaan we over. */
export function rollerOf(seats: Player[], turn: number): Player | undefined {
  const start = turn % seats.length;
  return [...seats.slice(start), ...seats.slice(0, start)].find((p) => !p.gone);
}

export function summarize(sheet: Game, game: number): PlayerState {
  const turnOf = new Map<number, number>();
  sheet.history.forEach((turn, t) => turn.cells.forEach((i) => turnOf.set(i, t)));
  const filledAt = (cells: typeof CELLS) =>
    cells.every((c) => turnOf.has(c.index))
      ? Math.max(...cells.map((c) => turnOf.get(c.index)!))
      : null;
  return {
    game,
    turns: sheet.history.length,
    cols: Array.from({ length: COLS }, (_, col) => filledAt(CELLS.filter((c) => c.col === col))),
    colors: COLORS.map((color) => filledAt(CELLS.filter((c) => c.color === color))),
    final: null,
  };
}

export const leftovers = (sheet: Game) => ({
  jokers: sheet.jokers.filter((used) => !used).length,
  stars: CELLS.filter((c) => c.star && !sheet.crossed[c.index]).length,
});

const earliest = (turns: (number | null)[]) => Math.min(...turns.map((t) => t ?? Infinity));

/** Is de hoge waarde voor mij weg? Pas als een ander hem in een eerdere worp had dan ik (nog) kan. */
export const takenByOthers = (me: PlayerState, others: PlayerState[], kind: 'cols' | 'colors') =>
  me[kind].map((mine, i) => earliest(others.map((p) => p[kind][i])) < (mine ?? me.turns));

/** De laatste worp: die waarin iemand als eerste zijn tweede kleur vol had. */
export function lastTurn(players: PlayerState[]): number | null {
  const second = players.map((p) => {
    const filled = p.colors.filter((t) => t !== null).sort((a, b) => a - b);
    return filled[1] ?? null;
  });
  const turn = earliest(second);
  return turn === Infinity ? null : turn;
}

export const isDone = (player: PlayerState, last: number | null) =>
  last !== null && player.turns > last;

export interface Result {
  id: string;
  name: string;
  total: number;
  jokers: number;
  winner: boolean;
}

/** Eindstand van wie het spel heeft uitgespeeld; wat anderen vol hadden, telt wel mee. Bij gelijke punten wint wie de meeste jokers over heeft; anders delen ze de winst. */
export function ranking(players: Player[]): Result[] {
  const points = (p: Player, kind: 'cols' | 'colors', first: number[], later: number[]) =>
    p[kind].reduce<number>((sum, turn, i) => {
      if (turn === null) return sum;
      return sum + (turn === earliest(players.map((q) => q[kind][i])) ? first[i] : later[i]);
    }, 0);
  const results = players.flatMap((p) => {
    if (!p.final) return [];
    const { jokers, stars } = p.final;
    const total =
      points(p, 'cols', COL_FIRST, COL_LATER) +
      points(p, 'colors', COLORS.map(() => COLOR_FIRST), COLORS.map(() => COLOR_LATER)) +
      jokers -
      STAR_PENALTY * stars;
    return [{ id: p.id, name: p.name, total, jokers }];
  });
  results.sort((a, b) => b.total - a.total || b.jokers - a.jokers);
  const best = results[0];
  return results.map((r) => ({
    ...r,
    winner: r.total === best.total && r.jokers === best.jokers,
  }));
}
