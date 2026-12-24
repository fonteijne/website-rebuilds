import { useSyncExternalStore } from 'react';
import type { Puzzle, TierId } from '../game/types.ts';

export interface Settings {
  autoCross: boolean;
  patterns: boolean;
  clock: boolean;
}

export interface SavedGame {
  puzzle: Puzzle;
  cells: number[];
  seconds: number;
}

export interface Store {
  settings: Settings;
  /** Het eerstvolgende level per moeilijkheid. */
  levels: Record<TierId, number>;
  /** Het lopende spel per moeilijkheid; altijd dat van het level in `levels`. */
  games: Partial<Record<TierId, SavedGame>>;
  seenRules: boolean;
}

const KEY = 'kattenkwaad:v1';

const defaults: Store = {
  settings: { autoCross: true, patterns: false, clock: false },
  levels: { makkelijk: 1, gemiddeld: 1, lastig: 1, duivels: 1 },
  games: {},
  seenRules: false,
};

const validGame = (game: SavedGame | undefined) =>
  !!game?.puzzle &&
  Array.isArray(game.cells) &&
  Array.isArray(game.puzzle.regions) &&
  Array.isArray(game.puzzle.solution) &&
  game.cells.length === game.puzzle.n ** 2 &&
  game.puzzle.regions.length === game.cells.length;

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

export function useStore<T>(select: (store: Store) => T): T {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => select(state),
  );
}
