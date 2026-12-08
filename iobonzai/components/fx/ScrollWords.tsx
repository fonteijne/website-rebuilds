"use client";

/**
 * Adapted from React Bits — ScrollReveal (https://reactbits.dev). Changes: GSAP SplitText words,
 * one scrubbed ScrollTrigger, reduced-motion static.
 *
 * Further changes vs. the original (gsap-skills: gsap-react, gsap-scrolltrigger, gsap-performance):
 * - No blur filter and no rotation: only `opacity` is animated (compositor-only, no repaint per word).
 * - No `will-change` on every word; GSAP handles layer promotion for the duration of the scrub.
 * - Words only (no lines), so no autoSplit is needed: inline-block words reflow on resize/font load.
 * - SplitText `aria: "auto"` (default) puts the full sentence in an aria-label on the element and
 *   hides the word wrappers, so screen readers read the heading as one sentence.
 * - The element has `data-split`, so it is hidden only while JS runs and before the split
 *   (globals.css); both matchMedia branches set `autoAlpha: 1`. No JS or reduced motion:
 *   the full sentence at full opacity, no split.
 * - Readability (WCAG 1.4.3, large text 3:1): unread words sit at 0.4 opacity (white at 0.4 is
 *   ~3.7:1 on ink and night; 0.15 was ~1.6:1), and the scrub ends when the heading's bottom
 *   reaches 70% of the viewport, so the sentence is fully lit while still in the lower part of
 *   the screen instead of only once it has passed the middle.
 * - SplitText is loaded on demand (loadSplitText, shared with SplitHeading) from the idle setup;
 *   the sentence stays in its pre-split state until it has arrived, and is shown unsplit if the
 *   load fails.
 * - Deep link into the section (/#built-by-io): shown at mount, so the `:target` CSS (which only
 *   holds until hydration) never hands over to a hidden heading before the idle setup.
 */
import { useRef, type ElementType, type ReactNode } from "react";
import type { SplitText } from "gsap/SplitText";
import { gsap, useGSAP, useIdleGSAP, MQ, isDeepTarget, loadSplitText } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Opacity of words that have not been "read" yet. */
  baseOpacity?: number;
  start?: string;
  end?: string;
};

export default function ScrollWords({
  as: Tag = "h2",
  children,
  className = "",
  id,
  baseOpacity = 0.4,
  start = "top 80%",
  end = "bottom 70%",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  // Synchronous: a deep-linked heading is visible from hydration on (cheap check only).
  useGSAP(
    () => {
      const el = ref.current;
      if (el && isDeepTarget(el)) gsap.set(el, { autoAlpha: 1 });
    },
    { scope: ref },
  );

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      // Reduced motion: no split, full opacity, nothing scroll-linked.
      mm.add(MQ.reduce, () => {
        gsap.set(el, { autoAlpha: 1 });
      });

      mm.add(MQ.motion, (_ctx, contextSafe) => {
        if (!contextSafe) return;
        let split: SplitText | undefined;
        let alive = true; // false once reverted (unmount or media change) while the load is pending
        const setup = contextSafe((Split: typeof SplitText) => {
          if (!alive) return;
          // span wrappers: valid inside headings; only opacity animates, so inline boxes are fine.
          split = Split.create(el, { type: "words", tag: "span", wordsClass: "scroll-word" });
          gsap.set(el, { autoAlpha: 1 });

          // One scrubbed ScrollTrigger for the whole sentence; the stagger turns the scroll range
          // into a reading wave (each word fades over roughly a third of the range).
          gsap.fromTo(
            split.words,
            { opacity: baseOpacity },
            {
              opacity: 1,
              ease: "none",
              duration: 1,
              stagger: 0.2,
              scrollTrigger: { trigger: el, start, end, scrub: 0.5 },
            },
          );
        }) as (Split: typeof SplitText) => void;
        loadSplitText().then(setup, () => {
          if (alive) gsap.set(el, { autoAlpha: 1 });
        });

        return () => {
          alive = false;
          split?.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-split>
      {children}
    </Tag>
  );
}
