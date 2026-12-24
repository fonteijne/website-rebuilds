import type { Puzzle, TierId } from './types.ts';

/**
 * Puzzels worden in een worker gemaakt, zodat het scherm nooit hapert.
 * Lukt een worker niet, dan rekent de hoofdthread het uit.
 */
const cache = new Map<string, Promise<Puzzle>>();
const waiting = new Map<string, (puzzle: Puzzle) => void>();
let worker: Worker | null | undefined;

const keyOf = (tier: TierId, level: number) => `${tier}:${level}`;

const onMainThread = (tier: TierId, level: number) =>
  import('./generator.ts').then(({ generate }) => generate(tier, level));

function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL('./puzzle.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Puzzle>) => {
      const key = keyOf(data.tier, data.level);
      waiting.get(key)?.(data);
      waiting.delete(key);
    };
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      for (const [key, resolve] of waiting) {
        const [tier, level] = key.split(':');
        void onMainThread(tier as TierId, Number(level)).then(resolve);
      }
      waiting.clear();
    };
  } catch {
    worker = null;
  }
  return worker;
}

export function loadPuzzle(tier: TierId, level: number): Promise<Puzzle> {
  const key = keyOf(tier, level);
  let puzzle = cache.get(key);
  if (!puzzle) {
    const active = getWorker();
    puzzle = active
      ? new Promise((resolve) => {
          waiting.set(key, resolve);
          active.postMessage({ tier, level });
        })
      : onMainThread(tier, level);
    cache.set(key, puzzle);
  }
  return puzzle;
}
