"use client";

import { useLayoutEffect, useRef, type ElementType, type ReactNode } from "react";
import type { SplitText } from "gsap/SplitText";
import { useLazyGSAP, isDeepTarget, loadSplitText, onIdle, durScale, EASE, STAGGER } from "@/lib/motion";
import { useMotion } from "@/components/providers/MotionProvider";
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
 * Masked line reveal with GSAP SplitText (site 1's SplitHeading, based on React Bits' SplitText;
 * gsap-skills: gsap-react useGSAP + scope + contextSafe, gsap-performance IO trigger + lazy plugin).
 *
 * - Lines rise through masks: yPercent 105 → 0 and rotation 1.5° → 0 (origin 0 100%), expo.out,
 *   stagger 0.08 (SPEC §3.12). `.split-line` has padding-block/margin-block 0.1em / 0.2em (descenders).
 * - Lazy: split only when the heading enters the viewport (observeOnce). SplitText is loaded on
 *   demand (loadSplitText), warmed in an idle callback after mount. Until it is split the heading
 *   is hidden by `[data-split]` (globals.css: only under :root.js + motion); a failed load shows it.
 * - autoSplit + the animation returned from onSplit: re-splits on resize/font load in sync.
 * - No motion (OS or the site toggle) or a deep link into this section: no split, just visible.
 *   A motion change reverts and rebuilds (dependencies: [motion], revertOnUpdate).
 * - SplitText (aria: "auto") keeps the accessible name on the element.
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
  const motion = useMotion();

  /** Deep link into this heading's section at mount (decided once, like DrawIcons). */
  const deep = useRef(false);

  // No motion or a deep link: visible right at hydration, without waiting for GSAP (lib/motion
  // loads it after `load` + idle). Reverted on a motion change.
  useLayoutEffect(() => {
    const el = ref.current;
    deep.current = isDeepTarget(el);
    if (!el || (motion && !deep.current)) return;
    el.style.opacity = "1";
    return () => {
      el.style.removeProperty("opacity");
    };
  }, [motion]);

  useLazyGSAP(
    (_ctx, contextSafe, gsap) => {
      const el = ref.current;
      if (!el || !contextSafe || !motion || deep.current) return;

      let split: SplitText | undefined;
      let alive = true;
      const reveal = contextSafe((Split: typeof SplitText) => {
        if (!alive) return;
        const scale = durScale();
        split = Split.create(el, {
          type: type === "lines" ? "lines" : `lines, ${type}`,
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { opacity: 1 });
            const targets = type === "chars" ? self.chars : type === "words" ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 105,
              rotation: type === "lines" ? 1.5 : 0,
              transformOrigin: "0% 100%",
              duration: (type === "chars" ? 0.8 : 1.0) * scale,
              ease: EASE.out,
              stagger: type === "chars" ? 0.02 : type === "words" ? 0.05 : STAGGER.line,
              delay,
            });
          },
        });
      }) as (Split: typeof SplitText) => void;
      const show = () => {
        if (alive) gsap.set(el, { opacity: 1 });
      };
      const stop = observeOnce([el], () => void loadSplitText().then(reveal, show), rootMargin);
      const cancelWarm = onIdle(() => void loadSplitText().catch(() => {}), 2000);
      return () => {
        alive = false;
        stop();
        cancelWarm();
        split?.revert();
      };
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-split>
      {children}
    </Tag>
  );
}
