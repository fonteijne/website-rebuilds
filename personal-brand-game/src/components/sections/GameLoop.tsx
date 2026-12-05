import { useRef } from 'react';
import { gsap, MQ, ScrollTrigger, useDeferredGSAP } from '../../lib/gsap';
import { loop } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import StatusChip from '../ui/StatusChip';
import Refs from '../ui/Refs';

export default function GameLoop() {
  const scope = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // The spine grows with scroll (transform only); each node pops when the spine reaches it.
        gsap.from('[data-spine]', {
          scaleY: 0,
          ease: 'none',
          scrollTrigger: { trigger: '[data-steps]', start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
        });
        // gsap-skills: ScrollTrigger.batch for a list of identical items.
        const nodes = gsap.utils.toArray<HTMLElement>('[data-node]');
        gsap.set(nodes, { scale: 0.4, autoAlpha: 0.25 });
        ScrollTrigger.batch(nodes, {
          start: 'top 70%',
          onEnter: (b) => gsap.to(b, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(2.2)', overwrite: true }),
          onLeaveBack: (b) => gsap.to(b, { scale: 0.4, autoAlpha: 0.25, duration: 0.3, overwrite: true }),
        });
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="spel" className="border-t border-line bg-paper-2/60 py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="spel"
          eyebrow="Spelmechaniek"
          title="De speelronde, zoals die nu vastligt."
          intro="Van intake tot maandranglijst. Elke stap verwijst naar de logboek-items waarop hij rust; kleine kanttekeningen staan erbij."
        />

        <ol data-steps className="relative mx-auto max-w-3xl">
          <span aria-hidden="true" className="absolute top-3 bottom-3 left-[1.375rem] w-[3px] rounded-full bg-line" />
          <span data-spine aria-hidden="true" className="absolute top-3 bottom-3 left-[1.375rem] w-[3px] origin-top rounded-full bg-xp" />
          {loop.map((s, i) => (
            <li key={s.title} className="relative grid grid-cols-[2.75rem_1fr] gap-4 pb-8 last:pb-0 md:gap-6">
              <span
                data-node
                className="relative z-10 grid size-11 place-items-center rounded-full bg-ink font-display text-lg font-bold text-xp ring-4 ring-paper-2"
              >
                {i + 1}
              </span>
              <div data-reveal className="card p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xl font-bold md:text-2xl">{s.title}</h3>
                  <StatusChip status={s.status} />
                </div>
                <p className="mt-2 text-ink-2 md:text-lg">{s.text}</p>
                {s.note && (
                  <p className="mt-3 flex gap-2 rounded-xl bg-paper px-3 py-2 text-[0.875rem] text-ink-2">
                    <span aria-hidden="true" className="text-xp-ink">
                      ↳
                    </span>
                    {s.note}
                  </p>
                )}
                <Refs refs={s.refs} className="mt-3" />
              </div>
            </li>
          ))}
        </ol>
        <p data-reveal className="mx-auto mt-8 max-w-3xl pl-[3.75rem] font-display text-lg font-semibold text-ink-2 md:pl-[4.25rem]">
          <span aria-hidden="true">↻ </span>En weer door naar het volgende weekplan.
        </p>
      </div>
    </section>
  );
}
