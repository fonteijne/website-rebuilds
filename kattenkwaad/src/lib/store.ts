import { useSyncExternalStore } from 'react';
import { BOWL, newRewards, type Rewards } from '../game/rewards.ts';
import type { Puzzle, TierId } from '../game/types.ts';

export interface Settings {
  autoCross: boolean;
  patterns: boolean;
  clock: boolean;
  sound: boolean;
  vibrate: boolean;
}

export interface SavedGame {
  puzzle: Puzzle;
  cells: number[];
  seconds: number;
  /** Aantal gevraagde hints; ontbreekt in oude opslag. */
  hints?: number;
}

export interface Store {
  settings: Settings;
  /** Het eerstvolgende level per moeilijkheid. */
  levels: Record<TierId, number>;
  /** Het lopende spel per moeilijkheid; altijd dat van het level in `levels`. */
  games: Partial<Record<TierId, SavedGame>>;
  rewards: Rewards;
  seenRules: boolean;
}

const KEY = 'kattenkwaad:v1';

const defaults: Store = {
  settings: { autoCross: true, patterns: false, clock: false, sound: true, vibrate: true },
  levels: { makkelijk: 1, gemiddeld: 1, lastig: 1, duivels: 1 },
  games: {},
  rewards: newRewards,
  seenRules: false,
};

const validGame = (game: SavedGame | undefined) =>
  !!game?.puzzle &&
  Array.isArray(game.cells) &&
  Array.isArray(game.puzzle.regions) &&
  Array.isArray(game.puzzle.solution) &&
  game.cells.length === game.puzzle.n ** 2 &&
  game.puzzle.regions.length === game.cells.length;

const validCount = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;

function readRewards(saved: Partial<Rewards> | undefined, levels: Store['levels']): Rewards {
  if (!saved) {
    // Speelde je al voordat er brokjes waren? Dan telt dat mee.
    const solved = Object.values(levels).reduce((sum, level) => sum + level - 1, 0);
    return { ...newRewards, bowl: Math.min(newRewards.bowl + solved, BOWL - 1) };
  }
  return {
    bowl: validCount(saved.bowl) ? Math.min(saved.bowl, BOWL - 1) : newRewards.bowl,
    cats: Object.fromEntries(Object.entries(saved.cats ?? {}).filter(([, visits]) => validCount(visits))),
    best: Object.fromEntries(Object.entries(saved.best ?? {}).filter(([, seconds]) => validCount(seconds))),
    fresh: Array.isArray(saved.fresh) ? saved.fresh.filter((id) => typeof id === 'string') : [],
    days: Array.isArray(saved.days) ? saved.days.filter((day) => typeof day === 'string') : [],
  };
}

function read(): Store {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Store>;
    const levels = { ...defaults.levels };
    for (const tier of Object.keys(levels) as TierId[]) {
      const level = saved.levels?.[tier];
      if (Number.isSafeInteger(level) && level! > 0) levels[tier] = level!;
    }
    const games = Object.fromEntries(
      Object.entries(saved.games ?? {}).filter(
        ([tier, game]) => validGame(game) && game.puzzle.level === levels[tier as TierId],
      ),
    );
    return {
      settings: { ...defaults.settings, ...saved.settings },
      levels,
      games,
      rewards: readRewards(saved.rewards, levels),
      seenRules: saved.seenRules === true,
    };
  } catch {
    return defaults;
  }
}

let state = read();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export const getStore = () => state;

export function update(change: (store: Store) => Partial<Store>) {
  state = { ...state, ...change(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Privémodus of vol: het spel werkt door, alleen zonder bewaren.
  }
  emit();
}

// Een tweede tabblad mag de voortgang van het eerste niet terugdraaien.
window.addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  state = read();
  emit();
});

// De app blijft op het beginscherm dagen open: na terugkeer kan het een andere dag zijn.
document.addEventListener('visibilitychange', emit);

export function useStore<T>(select: (store: Store) => T): T {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => select(state),
  );
}
