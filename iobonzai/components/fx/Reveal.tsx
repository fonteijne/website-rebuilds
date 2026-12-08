"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, prefersReducedMotion, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Travel in px on desktop; phones get 60%. */
  y?: number;
  stagger?: number;
  "aria-labelledby"?: string;
};

/**
 * Fade-up for blocks (adapted from React Bits' AnimatedContent / ScrollReveal; GSAP-only).
 * Children with [data-reveal-item] come in staggered; otherwise the whole block animates.
 *
 * - Trigger: IntersectionObserver (lib/inview.ts), not ScrollTrigger: with ~40 reveals on the
 *   page, creating a ScrollTrigger for each forced a layout per trigger during hydration.
 *   Items that enter in the same frame are staggered, like ScrollTrigger.batch. Once only.
 * - The hidden start state is CSS (`.js [data-reveal]`, `.js [data-reveal-item]`, opacity only),
 *   so setup only writes and never reads layout. The y offset is applied when the tween starts.
 * - Hidden with `opacity` (not `visibility`): links and buttons below the fold stay in the
 *   focus order and the screen-reader browse order; a focused item is revealed at once.
 * - No JS, reduced motion or a deep link (`:target`): everything is visible (globals.css). A deep
 *   link after a client navigation (no `:target`) is caught by isDeepTarget() at mount.
 */
export default function Reveal({ as: Tag = "div", children, className, id, y = 32, stagger = 0.08, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-item]"));
      const targets: HTMLElement[] = items.length ? items : [root];

      // Reduced motion, or a deep link into this block (#id; isDeepTarget also covers Next client
      // navigations, where :target never matches): show it as is, no entrance.
      if (prefersReducedMotion() || isDeepTarget(root)) {
        gsap.set([root, ...items], { opacity: 1 });
        return;
      }
      const small = window.matchMedia("(max-width: 639px)").matches;
      const shown = new WeakSet<Element>();

      const show = contextSafe((els: Element[], quick = false) => {
        const fresh = els.filter((el) => !shown.has(el));
        if (!fresh.length) return;
        fresh.forEach((el) => shown.add(el));
        gsap.fromTo(
          fresh,
          { opacity: 0, y: small ? Math.round(y * 0.6) : y },
          {
            opacity: 1,
            y: 0,
            duration: quick ? 0.35 : small ? 0.75 : 1,
            stagger: quick ? 0 : stagger,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform",
          },
        );
      }) as (els: Element[], quick?: boolean) => void;

      // With items, the wrapper itself is visible right away; the items stay hidden by CSS.
      if (items.length) gsap.set(root, { opacity: 1 });
      const stop = observeOnce(targets, (entered) => show(entered));

      // Keyboard users can tab into an item before it scrolls in: show it right away.
      const onFocus = (e: FocusEvent) => {
        const hit = targets.find((t) => t.contains(e.target as Node));
        if (hit) show([hit], true);
      };
      root.addEventListener("focusin", onFocus);
      return () => {
        stop();
        root.removeEventListener("focusin", onFocus);
      };
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal {...rest}>
      {children}
    </Tag>
  );
}
