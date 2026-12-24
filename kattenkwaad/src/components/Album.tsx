import { useLayoutEffect, useRef, useState } from 'react';
import { CATS, type AlbumCat } from '../cats.ts';
import { BOWL } from '../game/rewards.ts';
import { goHome } from '../lib/route.ts';
import { useStore } from '../lib/store.ts';
import { Bowl } from './Bowl.tsx';
import { Cat } from './Cat.tsx';
import { CatDialog } from './CatDialog.tsx';
import { Icon } from './icons.tsx';

export function Album() {
  const { cats, bowl, fresh } = useStore((store) => store.rewards);
  const [open, setOpen] = useState<AlbumCat | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const rank = ({ id }: AlbumCat) => (fresh.includes(id) ? 2 : cats[id] ? 1 : 0);
  const met = CATS.filter(({ id }) => cats[id]).length;

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const before = document.title;
    document.title = 'Kattenalbum · Kattenkwaad';
    heading.current?.focus({ preventScroll: true });
    return () => {
      document.title = before;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-md px-4 pt-3 pb-8">
      <header className="flex items-center gap-1">
        <a href="#/" className="icon-btn" aria-label="Terug naar het begin" onClick={(event) => { event.preventDefault(); goHome(); }}>
          <Icon name="back" />
        </a>
        <div>
          <h1 ref={heading} tabIndex={-1} className="font-display text-xl leading-tight font-bold">Kattenalbum</h1>
          <p className="text-sm leading-tight">{met} van {CATS.length} katten ontmoet</p>
        </div>
      </header>
      <main>
        <div className="card mt-4 text-center">
          <Bowl filled={bowl} />
          <p className="mt-2 text-sm">
            Los levels op en vul de bak. Nog {BOWL - bowl} {BOWL - bowl === 1 ? 'brokje' : 'brokjes'} en er komt {met < CATS.length ? 'een nieuwe kat' : 'een oude bekende'} langs.
          </p>
        </div>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(6rem,100%),1fr))] gap-2.5">
          {[...CATS].sort((a, b) => rank(b) - rank(a)).map((cat) => (
            <li key={cat.id}>
              {cats[cat.id] ? (
                <button type="button" className="polaroid" data-rare={cat.rare} onClick={() => setOpen(cat)}>
                  <Cat coat={cat.coat} extra={cat.extra} className="mx-auto w-4/5" />
                  <span className="block text-sm leading-tight font-bold wrap-anywhere">{cat.name}</span>
                  {fresh.includes(cat.id) && <span className="chip mt-1 inline-block">Nieuw</span>}
                </button>
              ) : (
                <div className="polaroid polaroid-empty">
                  <Cat coat={0} className="shadow-cat mx-auto w-4/5" />
                  <span className="block text-sm leading-tight">Nog niet ontmoet</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>
      {open && <CatDialog cat={open} visits={cats[open.id]} onClose={() => setOpen(null)} />}
    </div>
  );
}
