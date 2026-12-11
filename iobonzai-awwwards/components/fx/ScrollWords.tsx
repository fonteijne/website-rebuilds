"use client";

/**
 * Adapted from React Bits — ScrollReveal (https://reactbits.dev), via site 1's ScrollWords.
 * Changes: GSAP SplitText words + one scrubbed ScrollTrigger, created through useScrollFx
 * (lib/motion.ts: idle + lazy ScrollTrigger, motion and FX_LITE gated, reverted on a motion change).
 * gsap-skills: gsap-react, gsap-scrolltrigger, gsap-performance.
 *
 * - Only opacity animates (no blur, no rotation, no will-change per word).
 * - Unread words sit at `unread` opacity (default 0.5; on deep #000071 sand at 0.5 is ~3.8:1, so
 *   use it for large text only, ≥ 36 px). The scrub ends when the heading's bottom reaches 70 % of
 *   the viewport, so the sentence is fully lit while still in the lower part of the screen.
 * - Resting state = full opacity, unsplit: no motion, FX_LITE, no JS, or before the idle setup.
 *   The element is never hidden by CSS (no data-split), so nothing can stay invisible.
 * - SplitText `aria: "auto"` keeps the sentence as the element's accessible name.
 */
import { useRef, type ElementType, type ReactNode } from "react";
import type { SplitText } from "gsap/SplitText";
import { useScrollFx, loadSplitText } from "@/lib/motion";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Opacity of words that have not been "read" yet. Default 0.5. */
  unread?: number;
  start?: string;
  end?: string;
};

export default function ScrollWords({
  as: Tag = "h2",
  children,
  className = "",
  id,
  unread = 0.5,
  start = "top 80%",
  end = "bottom 70%",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useScrollFx(
    ({ contextSafe, gsap }) => {
      const el = ref.current;
      if (!el) return;
      let split: SplitText | undefined;
      let alive = true;
      const setup = contextSafe((Split: typeof SplitText) => {
        if (!alive) return;
        // span wrappers: valid inside headings; only opacity animates, so inline boxes are fine.
        split = Split.create(el, { type: "words", tag: "span", wordsClass: "scroll-word" });
        gsap.fromTo(
          split.words,
          { opacity: unread },
          {
            opacity: 1,
            ease: "none",
            duration: 1,
            stagger: 0.2,
            scrollTrigger: { trigger: el, start, end, scrub: 0.5 },
          },
        );
      }) as (Split: typeof SplitText) => void;
      loadSplitText().then(setup, () => {});
      return () => {
        alive = false;
        split?.revert();
      };
    },
    { scope: ref, dependencies: [unread, start, end] },
  );

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
