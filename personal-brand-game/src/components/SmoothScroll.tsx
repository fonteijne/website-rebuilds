import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap';

let lenis: Lenis | null = null;

/**
 * Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger stays in sync
 * (Lenis README + CLAUDE.md: autoRaf off, one ticker, touch stays native).
 * Not started at all under prefers-reduced-motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const l = new Lenis({ autoRaf: false, lerp: 0.12, syncTouch: false });
    lenis = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    // Fonts shift layout after first paint; recalculate trigger positions once.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      gsap.ticker.remove(tick);
      l.destroy();
      lenis = null;
    };
  }, []);
  return null;
}

/** Scroll to an element, through Lenis when it runs. */
export function scrollToEl(el: HTMLElement, offset = -80) {
  // Numeric targets: with an element target Lenis would also subtract the CSS scroll-padding.
  const target = () => el.getBoundingClientRect().top + window.scrollY + offset;
  if (lenis) {
    const l = lenis;
    // Sections may have just been mounted (lib/mount.ts): refresh Lenis' scroll limit first,
    // otherwise it clamps the target to the old page height.
    l.resize();
    l.scrollTo(target(), {
      duration: 1.1,
      // If content above changed height during the scroll, correct once at the end.
      onComplete: () => {
        if (Math.abs(el.getBoundingClientRect().top + offset) > 48) l.scrollTo(target(), { duration: 0.5 });
      },
    });
  } else {
    window.scrollTo({ top: target(), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

/** Pause smooth scroll while a modal is open (instead of overflow hacks). */
export function lockScroll(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}
