"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, prefersReducedMotion, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

// Registered here, not in lib/gsap.ts: only the home page splits text, so other routes don't load it.
if (typeof window !== "undefined") gsap.registerPlugin(SplitText);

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
      const reveal = contextSafe(() => {
        split = SplitText.create(el, {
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
      const stop = observeOnce([el], () => reveal(), rootMargin);
      return () => {
        stop();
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
