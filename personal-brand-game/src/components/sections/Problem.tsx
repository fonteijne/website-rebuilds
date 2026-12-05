import { Fragment, useRef } from 'react';
import { gsap, MQ, useDeferredGSAP } from '../../lib/gsap';
import { hypotheses, problem } from '../../content/concept';
import SectionHead from '../ui/SectionHead';
import Refs from '../ui/Refs';
import StatusChip from '../ui/StatusChip';

export default function Problem() {
  const scope = useRef<HTMLElement>(null);

  useDeferredGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        // Scrubbed: the uncomfortable words get struck through, then the answer lights up.
        const tl = gsap.timeline({
          scrollTrigger: { trigger: '[data-feelings]', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
        });
        tl.from('[data-strike]', { scaleX: 0, stagger: 0.25, ease: 'none' })
          .to('[data-word]', { opacity: 0.6, stagger: 0.25, ease: 'none' }, 0.15) // 0.6 keeps large text above 3:1
          .from('[data-answer]', { autoAlpha: 0.15, y: 16, ease: 'none' }, '>-0.1');
      });
    },
    { scope },
  );

  return (
    <section ref={scope} aria-labelledby="concept" className="py-20 md:py-28">
      <div className="wrap">
        <SectionHead
          id="concept"
          eyebrow="Probleem en motivatie · bevestigd"
          title="Twee behoeften, één drempel."
          intro="Voor ondernemers en professionals die hun personal brand willen opbouwen en onderhouden."
        />

        <div className="grid gap-4 md:grid-cols-2">
          {problem.needs.map((n, i) => (
            <article key={n.title} data-reveal className="card relative overflow-hidden p-6 md:p-8">
              <span
                aria-hidden="true"
                className="absolute -top-6 -right-2 font-display text-[9rem] leading-none font-extrabold text-paper-2"
              >
                {i + 1}
              </span>
              <p className="eyebrow relative text-xp-ink">{n.kicker}</p>
              <h3 className="relative mt-2 text-3xl font-bold md:text-4xl">{n.title}</h3>
              <p className="relative mt-3 max-w-md text-lg text-ink-2">{n.text}</p>
            </article>
          ))}
        </div>

        <div data-feelings className="mt-16 md:mt-24">
          <p className="max-w-4xl font-display text-[1.75rem] leading-tight font-semibold md:text-5xl md:leading-[1.08]">
            {problem.feelingsIntro}{' '}
            {problem.feelings.map((w, i) => (
              <span key={w}>
                {/* One strike per word, so multi-word feelings can wrap on narrow screens (reflow at 320 px). */}
                {w.split(' ').map((part, j) => (
                  <Fragment key={j}>
                    {j > 0 && ' '}
                    <span className="relative inline-block">
                      <span data-word>{part}</span>
                      <span
                        data-strike
                        aria-hidden="true"
                        className="absolute top-[55%] right-[-0.1em] left-[-0.1em] h-[0.12em] origin-left rounded-full bg-xp"
                      />
                    </span>
                  </Fragment>
                ))}
                {i < problem.feelings.length - 2 ? ', ' : i === problem.feelings.length - 2 ? ' of ' : '.'}
              </span>
            ))}
          </p>
          <p data-answer className="mt-6 max-w-3xl text-xl leading-snug md:text-2xl">
            <mark className="bg-xp-soft box-decoration-clone px-1 text-ink">{problem.answer}</mark>
          </p>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {problem.facts.map((f) => (
            <article key={f.title} data-reveal className="border-t-2 border-ink pt-4">
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-ink-2">{f.text}</p>
            </article>
          ))}
        </div>
        <Refs refs={problem.refs} className="mt-6" />

        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4" data-reveal>
            <h3 className="text-2xl font-bold md:text-3xl">Hypothesen om te testen</h3>
            <StatusChip status="idee" label="Te testen" />
          </div>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {hypotheses.items.map((h, i) => (
              <li key={h} data-reveal className="card flex gap-4 p-5 md:flex-col md:p-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink font-display text-lg font-bold text-xp">
                  H{i + 1}
                </span>
                <p className="text-lg leading-snug font-medium">{h}</p>
              </li>
            ))}
          </ol>
          <Refs refs={hypotheses.refs} className="mt-4" />
        </div>
      </div>
    </section>
  );
}
