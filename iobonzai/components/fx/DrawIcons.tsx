"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, useIdleGSAP, MQ, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
};

/** SVG shapes DrawSVG can draw. */
const SHAPES = ["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"].map((s) => `svg ${s}`).join(", ");

type Parts = { strokes: SVGElement[]; accents: SVGElement[]; dots: SVGElement[] };

/**
 * Line icons that draw themselves in, once, as each item scrolls into view (security section).
 * gsap-skills: gsap-react (useGSAP + scope, contextSafe), gsap-plugins (DrawSVG), gsap-performance
 * (one-shot trigger via IntersectionObserver, lib/inview.ts).
 * - Children with [data-draw-item] are batched (all that enter in the same frame): each fades up a little and
 *   its icon strokes draw 0% → 100% with a stagger; paths marked [data-draw] (the check mark,
 *   keyhole, pupil, scales) come last. Stroke-less dots (the EU star ring) scale in one by one.
 * - Round line caps render a dot at 0 length, so every stroke stays transparent until its own
 *   draw starts.
 * - Reduced motion: nothing is hidden or animated, icons are fully drawn. No JS: [data-reveal]
 *   only hides once JS runs, so everything is visible.
 * - Deep link into the section (/#security, also after a client navigation): the server-drawn
 *   icons stay as they are. The root is shown at mount (not at idle) and the idle setup neither
 *   hides nor redraws the items, so the visitor never sees the content blank out and come back.
 * - Callback animations are created through contextSafe, so a matchMedia change reverts them.
 */
export default function DrawIcons({ as: Tag = "div", children, className }: Props) {
  const ref = useRef<HTMLElement>(null);
  /** Deep link into this block at mount: no entrance at all (decided once, like Reveal). */
  const targetRef = useRef(false);

  // Synchronous, so a deep-linked root isn't hidden until the idle callback. Only a cheap check
  // otherwise; the real setup stays in the idle callback below.
  useGSAP(
    () => {
      const root = ref.current;
      targetRef.current = isDeepTarget(root);
      if (root && targetRef.current) gsap.set(root, { opacity: 1 });
    },
    { scope: ref },
  );

  useIdleGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-draw-item]", root);

      const mm = gsap.matchMedia();
      // `motion` must be in the conditions: matchMedia only calls back when one of them matches.
      mm.add({ motion: MQ.motion, reduce: MQ.reduce, small: MQ.small }, (context, contextSafe) => {
        const { reduce, small } = context.conditions as { motion: boolean; reduce: boolean; small: boolean };
        gsap.set(root, { opacity: 1 });
        if (reduce || !items.length || !contextSafe || targetRef.current) return;

        const parts = new Map<Element, Parts>();
        items.forEach((item) => {
          const shapes = Array.from(item.querySelectorAll<SVGElement>(SHAPES));
          const lines = shapes.filter((s) => s.getAttribute("stroke") !== "none");
          parts.set(item, {
            strokes: lines.filter((s) => !s.hasAttribute("data-draw")),
            accents: lines.filter((s) => s.hasAttribute("data-draw")),
            dots: shapes.filter((s) => s.getAttribute("stroke") === "none"),
          });
        });
        const all = Array.from(parts.values());
        const lines = all.flatMap((p) => [...p.strokes, ...p.accents]);
        const dots = all.flatMap((p) => p.dots);

        // opacity (not autoAlpha): items stay in the screen-reader browse order before they draw.
        gsap.set(items, { opacity: 0, y: small ? 14 : 22 });
        if (lines.length) gsap.set(lines, { drawSVG: "0%", opacity: 0 });
        if (dots.length) gsap.set(dots, { autoAlpha: 0, scale: 0.3, transformOrigin: "50% 50%" });

        const draw = contextSafe((batch: Element[]) => {
          batch.forEach((item, i) => {
            const p = parts.get(item);
            if (!p) return;
            const tl = gsap.timeline({ delay: i * 0.12 });
            tl.to(item, { opacity: 1, y: 0, duration: small ? 0.7 : 0.85, ease: "power3.out" }, 0);
            if (p.dots.length) {
              tl.to(p.dots, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)", stagger: 0.045 }, 0.2);
            }
            if (p.strokes.length) {
              tl.set(p.strokes, { opacity: 1, stagger: 0.14 }, 0.2).to(
                p.strokes,
                { drawSVG: "100%", duration: 1, ease: "power2.inOut", stagger: 0.14 },
                "<",
              );
            }
            if (p.accents.length) {
              const at = p.strokes.length ? ">-0.25" : 0.3;
              tl.set(p.accents, { opacity: 1, stagger: 0.1 }, at).to(
                p.accents,
                { drawSVG: "100%", duration: 0.6, ease: "power2.out", stagger: 0.1 },
                "<",
              );
            }
          });
        }) as (batch: Element[]) => void;

        // IntersectionObserver instead of ScrollTrigger.batch: no forced layout per item on mount.
        return observeOnce(items, draw, "0px 0px -12% 0px");
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} data-reveal>
      {children}
    </Tag>
  );
}
