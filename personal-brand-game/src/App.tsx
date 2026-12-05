import { startTransition, useEffect, useRef, useState } from 'react';
import SmoothScroll from './components/SmoothScroll';
import Header, { Logo } from './components/Header';
import Hero from './components/sections/Hero';
import Problem from './components/sections/Problem';
import GameLoop from './components/sections/GameLoop';
import Scores from './components/sections/Scores';
import Social from './components/sections/Social';
import Coach from './components/sections/Coach';
import Prototype from './components/sections/Prototype';
import Mvp from './components/sections/Mvp';
import Register from './components/sections/Register';
import OpenQuestions from './components/sections/OpenQuestions';
import { gsap, MQ, ScrollTrigger, useDeferredGSAP } from './lib/gsap';
import { goToHash, onAnchorClick } from './lib/anchors';
import { markFullyMounted, onMountAllRequest } from './lib/mount';
import { site } from './content/concept';

/**
 * Everything after the hero, in page order. The hero renders first; each step after a paint
 * adds the next section, so no single render + layout blocks the main thread for long (see lib/mount.ts).
 */
const sections = [Problem, GameLoop, Scores, Social, Coach, Prototype, Mvp, Register, OpenQuestions];
const LAST_STAGE = sections.length;

export default function App() {
  const main = useRef<HTMLElement>(null);
  // A deep link (#log-12, #prototype) needs the whole page straight away.
  const [stage, setStage] = useState(() => (window.location.hash.length > 1 ? LAST_STAGE : 0));
  const complete = stage >= LAST_STAGE;
  const revealSeen = useRef(new WeakSet<Element>());

  useEffect(() => onMountAllRequest(() => setStage(LAST_STAGE)), []);

  // Deep link to a section (#score): the target only exists once React has rendered, so scroll there ourselves.
  // Log entries (#log-12) are handled by the log itself, which also opens the entry.
  useEffect(() => {
    const { hash } = window.location;
    if (hash.length > 1 && !/^#log-\d+$/.test(hash)) goToHash(hash, false);
  }, []);

  useEffect(() => {
    if (complete) {
      markFullyMounted();
      return;
    }
    // Next step after the browser has painted; the render itself is time-sliced (transition).
    let t = 0;
    const raf = requestAnimationFrame(() => {
      t = window.setTimeout(() => startTransition(() => setStage((s) => Math.min(s + 1, LAST_STAGE))), 0);
    });
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [complete, stage]);

  // Batched reveal for static blocks (gsap-skills: ScrollTrigger.batch for lists of similar items).
  // Runs for the blocks each step adds; blocks that are already on screen at that moment stay as they are.
  useDeferredGSAP(
    () => {
      const fresh = gsap.utils.toArray<HTMLElement>('[data-reveal]').filter((el) => !revealSeen.current.has(el));
      fresh.forEach((el) => revealSeen.current.add(el));
      if (!fresh.length) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const fold = window.innerHeight;
        const els = fresh.filter((el) => el.getBoundingClientRect().top > fold);
        if (!els.length) return;
        gsap.set(els, { opacity: 0, y: 28 });
        ScrollTrigger.batch(els, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            // A jump (anchor, deep link) can enter dozens of blocks at once: the ones already scrolled past
            // are shown straight away, and the stagger for the rest stays short.
            const passed = batch.filter((el) => el.getBoundingClientRect().bottom <= 0);
            const shown = batch.filter((el) => !passed.includes(el));
            if (passed.length) gsap.set(passed, { opacity: 1, y: 0, overwrite: true });
            if (shown.length)
              gsap.to(shown, { opacity: 1, y: 0, duration: 0.8, stagger: Math.min(0.08, 0.4 / shown.length), overwrite: true });
          },
        });
      });
    },
    { scope: main, dependencies: [stage] },
  );

  // Layout below the fold keeps changing after load (log filters, opened entries, the prototype).
  // Re-measure ScrollTrigger positions once it settles, so no reveal waits at a stale position.
  useEffect(() => {
    const el = main.current;
    if (!complete || !el) return;
    let t = 0;
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false; // the initial observation
        return;
      }
      clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [complete]);

  useEffect(() => {
    document.addEventListener('click', onAnchorClick);
    return () => document.removeEventListener('click', onAnchorClick);
  }, []);

  return (
    <>
      <SmoothScroll />
      <a
        href="#inhoud"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 font-semibold text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        Naar de inhoud
      </a>
      <Header />
      <main ref={main} id="inhoud" tabIndex={-1} className="outline-none">
        <Hero />
        {sections.slice(0, stage).map((Section, i) => (
          <Section key={i} />
        ))}
      </main>
      {complete && (
        <footer className="on-night bg-ink py-12 text-night-mute">
          <div className="wrap flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="flex items-center gap-2.5 font-display text-lg font-bold text-night-text">
                <Logo className="size-7 rounded-[25%] ring-1 ring-night-line" /> {site.title}
              </p>
              <p className="mt-3 text-[0.9375rem]">
                Conceptdocument. Bijgewerkt tot en met de brainstormsessie van {site.sessie}; de sessie is gepauzeerd. Status:{' '}
                {site.status.toLowerCase()}
              </p>
            </div>
            <a href="#top" className="font-semibold text-night-text underline underline-offset-4">
              Terug naar boven ↑
            </a>
          </div>
        </footer>
      )}
    </>
  );
}
