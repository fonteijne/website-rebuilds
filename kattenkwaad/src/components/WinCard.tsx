import { useEffect, useRef, useState } from 'react';
import { catById } from '../cats.ts';
import { TREAT_NAMES, WIN_TITLES } from '../content.ts';
import { BOWL, type Outcome } from '../game/rewards.ts';
import type { TierId } from '../game/types.ts';
import { hrefFor, replaceRoute } from '../lib/route.ts';
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap.ts';
import { getStore } from '../lib/store.ts';
import { Bowl } from './Bowl.tsx';
import { CatDialog } from './CatDialog.tsx';

export function WinCard({ tier, level, time, outcome }: { tier: TierId; level: number; time: string; outcome: Outcome | null }) {
  const [stage, setStage] = useState<'box' | 'open' | 'done'>(outcome?.cat ? 'box' : 'done');
  const card = useRef<HTMLElement>(null);
  const primary = useRef<HTMLElement>(null);
  const visitor = outcome?.cat ? catById(outcome.cat) : undefined;
  const left = outcome ? BOWL - outcome.bowlAfter : 0;

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(card.current, { y: 24, opacity: 0, duration: 0.4, delay: 0.25, ease: 'back.out(1.6)' });
    });
  });

  useEffect(() => {
    if (stage === 'open') return;
    primary.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: 'nearest' });
  }, [stage]);

  return (
    <section ref={card} className="win card text-center" aria-labelledby="win-title">
      <h2 id="win-title" className="font-display text-[clamp(1.4rem,7vw,1.9rem)] leading-tight font-extrabold wrap-anywhere">
        {WIN_TITLES[level % WIN_TITLES.length]}
      </h2>
      <p id="win-time" className="mt-1">
        Opgelost in {time}.{outcome?.record && <strong> Nieuw record!</strong>}
      </p>
      {outcome && (
        <div id="win-treats">
          <ul className="mt-2 mb-3 flex flex-wrap justify-center gap-1.5">
            {outcome.treats.map(({ reason, amount }) => (
              <li key={reason} className="chip" data-reason={reason}>+{amount} {TREAT_NAMES[reason]}</li>
            ))}
          </ul>
          <Bowl from={outcome.bowlBefore} filled={outcome.cat && stage === 'box' ? BOWL : outcome.bowlAfter} delay={0.7} />
          <p className="mt-2 mb-3 text-sm">
            {outcome.cat && stage === 'box'
              ? 'De bak is vol. Er zit iemand in de doos!'
              : `Nog ${left} ${left === 1 ? 'brokje' : 'brokjes'} tot de volgende kat.`}
          </p>
        </div>
      )}
      {stage === 'box' && (
        <button ref={(node) => { primary.current = node; }} type="button" className="btn btn-main box-btn mb-2 w-full" aria-describedby="win-title win-time win-treats" onClick={() => setStage('open')}>
          Maak de doos open
        </button>
      )}
      <a
        ref={(node) => { if (stage !== 'box') primary.current = node; }}
        href={hrefFor(tier, level + 1)}
        aria-describedby={outcome ? 'win-title win-time win-treats' : 'win-title win-time'}
        className={`btn w-full ${stage === 'box' ? 'btn-quiet' : 'btn-main'} ${outcome ? '' : 'mt-4'}`}
        onClick={(event) => { event.preventDefault(); replaceRoute(hrefFor(tier, level + 1)); }}
      >
        Volgend level
      </a>
      {stage === 'open' && visitor && (
        <CatDialog cat={visitor} visits={getStore().rewards.cats[visitor.id] ?? 1} reveal onClose={() => setStage('done')} />
      )}
    </section>
  );
}
