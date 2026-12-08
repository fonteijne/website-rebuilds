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
 */
import { useRef, type ElementType, type ReactNode } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap, useIdleGSAP, MQ } from "@/lib/gsap";

// Registered here, not in lib/gsap.ts: only the home page splits text, so other routes don't load it.
if (typeof window !== "undefined") gsap.registerPlugin(SplitText);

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

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      // Reduced motion: no split, full opacity, nothing scroll-linked.
      mm.add(MQ.reduce, () => {
        gsap.set(el, { autoAlpha: 1 });
      });

      mm.add(MQ.motion, () => {
        // span wrappers: valid inside headings; only opacity animates, so inline boxes are fine.
        const split = SplitText.create(el, { type: "words", tag: "span", wordsClass: "scroll-word" });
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

        return () => split.revert();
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
