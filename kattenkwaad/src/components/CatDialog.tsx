import { useEffect, useRef } from 'react';
import type { AlbumCat } from '../cats.ts';
import { burst } from '../lib/burst.ts';
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap.ts';
import { sounds } from '../lib/sound.ts';
import { getStore, update } from '../lib/store.ts';
import { Cat } from './Cat.tsx';
import { Dialog } from './Dialog.tsx';

/** Eén kat in het groot: als onthulling na een volle bak, of vanuit het album. */
export function CatDialog({ cat, visits, reveal = false, onClose }: { cat: AlbumCat; visits: number; reveal?: boolean; onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!getStore().rewards.fresh.includes(cat.id)) return;
    update(({ rewards }) => ({ rewards: { ...rewards, fresh: rewards.fresh.filter((id) => id !== cat.id) } }));
  }, [cat.id]);
  useGSAP(
    () => {
      if (reveal) sounds.reveal();
      else sounds.meow();
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from('.portrait', { scale: 0.2, rotation: reveal ? -25 : 0, duration: 0.6, delay: reveal ? 0.25 : 0, ease: 'back.out(2)' });
        if (reveal) {
          gsap.delayedCall(0.4, () => {
            const { offsetWidth, offsetHeight } = stage.current!;
            burst(stage.current!, offsetWidth / 2, offsetHeight / 2, 18, 130);
          });
        }
      });
    },
    { scope: stage },
  );
  return (
    <Dialog title={cat.name} onClose={onClose} closeLabel={reveal ? 'Welkom!' : 'Klaar'}>
      <div className="cat-sheet">
        <div ref={stage} className="stage" data-rare={cat.rare}>
          <Cat coat={cat.coat} extra={cat.extra} mood="happy" className="portrait mx-auto size-36" />
        </div>
        <div>
          <p className="mt-4 text-center text-lg text-balance">{cat.bio}</p>
          <p className="mt-1 text-center text-sm">
            {cat.rare && 'Zeldzame gast. '}
            {visits === 1 ? 'Eén keer langsgekomen.' : `${visits} keer langsgekomen.`}
          </p>
        </div>
      </div>
    </Dialog>
  );
}
