import { useEffect } from 'react';
import { TIERS } from '../content.ts';
import { EMPTY } from '../game/types.ts';
import { loadPuzzle } from '../game/puzzles.ts';
import { askInstall, usePwa } from '../lib/pwa.ts';
import { hrefFor, leaveHome } from '../lib/route.ts';
import { useStore } from '../lib/store.ts';
import { Cat, type Mood } from './Cat.tsx';
import type { DialogName } from './dialogs.tsx';
import { Icon } from './icons.tsx';
import { Scene } from './Scene.tsx';

const FACES: { coat: number; mood: Mood }[] = [
  { coat: 0, mood: 'happy' },
  { coat: 2, mood: 'smug' },
  { coat: 7, mood: 'smug' },
  { coat: 1, mood: 'angry' },
];

export function Home({ onDialog }: { onDialog: (name: DialogName) => void }) {
  const levels = useStore((store) => store.levels);
  const games = useStore((store) => store.games);
  const { installed } = usePwa();

  // Zet de volgende levels alvast klaar, zodat een spel direct opent.
  useEffect(() => {
    for (const { id } of TIERS) if (!games[id]) void loadPuzzle(id, levels[id]);
  }, [levels, games]);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 pt-3 pb-6">
      <header className="flex justify-end gap-1">
        <button type="button" className="icon-btn" aria-label="Zo werkt het" onClick={() => onDialog('rules')}><Icon name="rules" /></button>
        <button type="button" className="icon-btn" aria-label="Instellingen" onClick={() => onDialog('settings')}><Icon name="settings" /></button>
      </header>
      <main className="flex flex-1 flex-col">
        <h1 className="text-center font-display text-[clamp(2.6rem,13.5vw,3.9rem)] leading-none font-extrabold tracking-tight">Kattenkwaad</h1>
        <p className="mt-2 mb-3 text-center text-balance">Geef elke kat een eigen plek. Ze kunnen elkaar niet luchten.</p>
        <Scene />
        <nav aria-label="Kies een moeilijkheid" className="mt-5">
          <ul className="space-y-3">
            {TIERS.map(({ id, name, size, blurb }, i) => {
              const game = games[id];
              const busy = game?.cells.some((state) => state !== EMPTY);
              const level = levels[id];
              return (
                <li key={id}>
                  <a href={hrefFor(id, level)} className="tier" data-tier={id} onClick={leaveHome}>
                    <Cat {...FACES[i]} className="size-12 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl leading-tight font-bold">{name}</span>
                      <span className="block text-sm leading-snug">{blurb}</span>
                    </span>
                    <span className="text-right text-sm leading-snug">
                      <span className="block font-bold">{busy ? 'Verder met' : 'Level'} {level}</span>
                      <span className="block">{size}</span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        {!installed && (
          <button
            type="button"
            className="btn btn-quiet mt-5 self-center"
            onClick={async () => {
              if (!(await askInstall())) onDialog('install');
            }}
          >
            Zet op je beginscherm
          </button>
        )}
      </main>
    </div>
  );
}
