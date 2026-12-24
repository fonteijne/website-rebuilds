import { useEffect, useState } from 'react';
import { Album } from './components/Album.tsx';
import { Dialogs, type DialogName } from './components/dialogs.tsx';
import { Game } from './components/Game.tsx';
import { Home } from './components/Home.tsx';
import { Cat } from './components/Cat.tsx';
import { loadPuzzle } from './game/puzzles.ts';
import type { Puzzle, TierId } from './game/types.ts';
import { applyUpdate, usePwa } from './lib/pwa.ts';
import { useRoute } from './lib/route.ts';
import { unlockSound } from './lib/sound.ts';
import { getStore, update, useStore } from './lib/store.ts';

function Loader({ tier, level, onDialog }: { tier: TierId; level: number; onDialog: (name: DialogName) => void }) {
  // Een bewaard spel brengt zijn eigen puzzel mee, ook als de generator ooit verandert.
  const [puzzle, setPuzzle] = useState<Puzzle | null>(() => {
    const game = getStore().games[tier];
    return game?.puzzle.level === level ? game.puzzle : null;
  });
  useEffect(() => {
    if (puzzle) return;
    let active = true;
    void loadPuzzle(tier, level).then((result) => active && setPuzzle(result));
    return () => {
      active = false;
    };
  }, [puzzle, tier, level]);

  if (puzzle) return <Game puzzle={puzzle} onDialog={onDialog} />;
  return (
    <div className="grid h-full place-items-center" role="status">
      <div className="loading text-center">
        <Cat coat={2} mood="happy" className="mx-auto size-20" />
        <p className="mt-2">De katten zoeken een plek…</p>
      </div>
    </div>
  );
}

export function App() {
  const route = useRoute();
  const patterns = useStore((store) => store.settings.patterns);
  const { updateReady } = usePwa();
  const [dialog, setDialog] = useState<DialogName | null>(null);

  useEffect(() => {
    if (!route || route === 'album' || getStore().seenRules) return;
    setDialog('rules');
    update(() => ({ seenRules: true }));
  }, [route]);

  return (
    <div className="app" data-patterns={patterns || undefined} onPointerUpCapture={unlockSound} onClickCapture={unlockSound} onKeyDownCapture={unlockSound}>
      <div className="top-edge" aria-hidden="true" />
      {route === 'album' ? (
        <Album />
      ) : route ? (
        <Loader key={`${route.tier}:${route.level}`} {...route} onDialog={setDialog} />
      ) : (
        <Home onDialog={setDialog} />
      )}
      {updateReady && !route && (
        <div role="status" className="update card flex items-center justify-between gap-3">
          Er is een nieuwe versie.
          <button type="button" className="btn btn-main" onClick={applyUpdate}>Vernieuwen</button>
        </div>
      )}
      <Dialogs open={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}
