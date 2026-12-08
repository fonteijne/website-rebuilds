"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import type { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, prefersReducedMotion, isDeepTarget, loadSplitText, onIdle } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  type?: "lines" | "words" | "chars";
  delay?: number;
  /** Bottom inset of the viewport where the reveal starts (IntersectionObserver rootMargin). */
  rootMargin?: string;
};

/**
 * Masked text reveal with GSAP SplitText (based on React Bits' SplitText; pattern from
 * amaezin-design/src/components/SplitHeading.tsx).
 * - Lazy: the heading is only split when it enters the viewport (IntersectionObserver,
 *   lib/inview.ts). Splitting measures lines, so splitting every heading on mount meant a forced
 *   layout per heading during hydration (gsap-performance).
 * - SplitText itself is loaded on demand (loadSplitText, its own chunk): warmed in an idle callback
 *   after mount, so it is normally there before the first heading scrolls in. A heading that
 *   enters before the module has arrived simply stays in its pre-split state (hidden by
 *   `.js [data-split]`, nothing shown and taken back) and reveals once it is loaded. If the load
 *   fails, the heading is shown as is.
 * - The animation is created and returned in onSplit, so autoSplit re-splits on resize or font
 *   load and keeps the progress in sync (a finished reveal stays finished).
 * - Reduced motion: no split, only made visible.
 * - SplitText (aria: "auto") puts an aria-label on the element and aria-hidden on the parts.
 *
 * Not for the hero H1 (LCP): that stays server-visible and only gets a CSS keyframe
 * (.hero-line in globals.css).
 */
export default function SplitHeading({
  as: Tag = "h2",
  children,
  className = "",
  id,
  type = "lines",
  delay = 0,
  rootMargin = "0px 0px -15% 0px",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe) return;
      // Reduced motion, or a deep link into this heading's section (#id, also after a client
      // navigation, where :target never matches): no split, just show.
      if (prefersReducedMotion() || isDeepTarget(el)) {
        gsap.set(el, { opacity: 1 });
        return;
      }

      let split: SplitText | undefined;
      let alive = true; // false once reverted: a load that resolves after unmount must not split
      const reveal = contextSafe((Split: typeof SplitText) => {
        if (!alive) return;
        split = Split.create(el, {
          type: type === "lines" ? "lines" : `lines, ${type}`,
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { opacity: 1 });
            const targets = type === "chars" ? self.chars : type === "words" ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 110,
              duration: type === "chars" ? 0.9 : 1.05,
              ease: "expo.out",
              stagger: type === "chars" ? 0.02 : type === "words" ? 0.05 : 0.09,
              delay,
            });
          },
        });
      });
      const show = () => {
        if (alive) gsap.set(el, { opacity: 1 });
      };
      const stop = observeOnce([el], () => void loadSplitText().then(reveal, show), rootMargin);
      // Warm the chunk while the page is idle (memoised: one request for all headings).
      const cancelWarm = onIdle(() => void loadSplitText().catch(() => {}), 2000);
      return () => {
        alive = false;
        stop();
        cancelWarm();
        split?.revert();
      };
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-split>
      {children}
    </Tag>
  );
}
