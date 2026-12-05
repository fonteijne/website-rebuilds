import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';
import type { RefObject } from 'react';

// Register once, before any useGSAP/ScrollTrigger usage (gsap-skills: gsap-react, gsap-scrolltrigger).
// Only the plugins this site actually uses (gsap-skills: gsap-performance).
gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

gsap.defaults({ ease: 'power3.out', duration: 0.8 });

/** Media queries shared by every gsap.matchMedia() call (gsap-skills: gsap-react → responsive + reduced motion). */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  desktop: '(min-width: 768px)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches;
}

/**
 * useGSAP, but the setup runs in its own task right after React's commit instead of inside it.
 * Sections mount one by one after the first paint (see lib/mount.ts); this keeps each of those
 * tasks short (performance budget: TBT). contextSafe keeps everything in the component's
 * gsap.context, so it is still reverted on unmount (gsap-skills: gsap-react).
 * Only for content that mounts below the fold; the hero animates in its own commit.
 */
export function useDeferredGSAP(setup: () => void, config: { scope: RefObject<Element | null>; dependencies?: unknown[] }) {
  useGSAP((_, contextSafe) => {
    const id = window.setTimeout(contextSafe!(setup), 0);
    return () => clearTimeout(id);
  }, config);
}

export { gsap, ScrollTrigger, useGSAP };
