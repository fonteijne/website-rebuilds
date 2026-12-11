"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, useIdleGSAP, MQ, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";
import { useMotion } from "@/components/providers/MotionProvider";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
};

/** SVG shapes that can be drawn (same list as the armed rule in globals.css). */
const SHAPES = ["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"].map((s) => `svg ${s}`).join(", ");
/** On the root while the entrance is armed: globals.css then holds items and strokes in the start state. */
const ARMED = "data-draw-armed";
/** On the root once the idle setup has decided (or at mount for a deep link): globals.css hides the root until then (motion only). */
const READY = "data-draw-ready";
const DRAWN = "data-drawn";

type Parts = { strokes: SVGElement[]; accents: SVGElement[]; dots: SVGElement[] };

/**
 * Copied from site 1 (iobonzai). Changes for this site: motion from useMotion() (OS + site
 * toggle, revertOnUpdate) instead of the reduce/motion media queries; the root is hidden before
 * the idle setup by `[data-draw-root]:not([data-draw-ready])` (globals.css, :root.js + motion
 * only) instead of site 1's [data-reveal]; no ScrollTrigger and no DrawSVG.
 *
 * Line icons that draw themselves in, once, as each item scrolls into view (security section).
 * gsap-skills: gsap-react (useGSAP + scope, contextSafe), gsap-performance (one-shot trigger via
 * IntersectionObserver, lib/inview.ts; nothing measured at setup).
 * - Children with [data-draw-item] are batched (all that enter in the same frame): each fades up a little and
 *   its icon strokes draw 0% → 100% with a stagger; paths marked [data-draw] (the check mark,
 *   keyhole, pupil, scales) come last. Stroke-less dots (the EU star ring) scale in one by one.
 * - No DrawSVG: every stroke gets pathLength="1" at setup (an attribute write, no layout), so a
 *   dash of 1 is the whole path and the draw is a strokeDashoffset tween 1 → 0 (same look as
 *   drawSVG 0% → 100%). DrawSVG measured every path (getTotalLength/getBBox) in the idle setup.
 * - The start state is CSS (`[data-draw-armed]` in globals.css: items faded down, strokes undrawn);
 *   the setup only sets that attribute, the tweens go to the end state. Round line caps render a
 *   dot at 0 length, so every stroke also stays transparent until its own draw starts.
 * - Reduced motion: nothing is hidden or animated, icons are fully drawn. No JS: [data-reveal]
 *   only hides once JS runs, so everything is visible.
 * - Deep link into the section (/#security, also after a client navigation): the server-drawn
 *   icons stay as they are. The root is shown at mount (not at idle) and the idle setup neither
 *   hides nor redraws the items, so the visitor never sees the content blank out and come back.
 * - Callback animations are created through contextSafe, so a matchMedia change reverts them.
 */
export default function DrawIcons({ as: Tag = "div", children, className }: Props) {
  const ref = useRef<HTMLElement>(null);
  const motion = useMotion();
  /** Deep link into this block at mount: no entrance at all (decided once, like Reveal). */
  const targetRef = useRef(false);

  // Synchronous, so a deep-linked root isn't hidden until the idle callback. Only a cheap check
  // otherwise; the real setup stays in the idle callback below.
  useGSAP(
    () => {
      const root = ref.current;
      targetRef.current = isDeepTarget(root);
      if (root && (targetRef.current || !motion)) root.setAttribute(READY, "");
    },
    { scope: ref, dependencies: [motion] },
  );

  useIdleGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const items = gsap.utils.toArray<HTMLElement>("[data-draw-item]", root);

      root.setAttribute(READY, "");
      if (!motion) return;
      const mm = gsap.matchMedia();
      // `all` always matches: matchMedia only calls back when one of the conditions matches.
      mm.add({ all: "all", small: MQ.small }, (context, contextSafe) => {
        const { small } = context.conditions as { all: boolean; small: boolean };
        // Items that already drew carry data-drawn (kept across re-runs): a matchMedia re-run after
        // a breakpoint crossing or a rotation re-arms only the ones still waiting, so nothing that
        // was on screen is hidden again until it scrolls back into view.
        const pending = items.filter((item) => !item.hasAttribute(DRAWN));
        if (!pending.length || !contextSafe || targetRef.current) return;

        const parts = new Map<Element, Parts>();
        pending.forEach((item) => {
          // Icon shapes only: the arrow of a link inside the item (Security: the DPA links) is text, not
          // part of the drawing, and shows with the link.
          const shapes = Array.from(item.querySelectorAll<SVGElement>(SHAPES)).filter((s) => !s.closest("a"));
          const lines = shapes.filter((s) => s.getAttribute("stroke") !== "none");
          parts.set(item, {
            strokes: lines.filter((s) => !s.hasAttribute("data-draw")),
            accents: lines.filter((s) => s.hasAttribute("data-draw")),
            dots: shapes.filter((s) => s.getAttribute("stroke") === "none"),
          });
        });
        const lines = Array.from(parts.values()).flatMap((p) => [...p.strokes, ...p.accents]);

        // Arm the CSS start state: opacity (not visibility), so items stay in the screen-reader
        // browse order before they draw. The dots sit in the hidden item until it enters; their
        // start state is set when it does (not at idle: that measured every dot, getBBox).
        // The CSS start state keys on a lowercase data attribute: Chromium doesn't re-run style for a
        // selector on the camelCase SVG attribute `pathLength` set after the first style pass.
        lines.forEach((s) => {
          s.setAttribute("pathLength", "1");
          s.setAttribute("data-draw-line", "");
        });
        root.setAttribute(ARMED, "");

        const draw = contextSafe((batch: Element[]) => {
          batch.forEach((item, i) => {
            const p = parts.get(item);
            if (!p) return;
            const tl = gsap.timeline({ delay: i * 0.12, onComplete: () => item.setAttribute(DRAWN, "") });
            tl.to(item, { opacity: 1, y: 0, duration: small ? 0.7 : 0.85, ease: "power3.out" }, 0);
            if (p.dots.length) {
              // One set for all dots (reads them all, then writes): a staggered fromTo reads and
              // writes per dot, which forces a style recalc for each one inside a scroll frame.
              gsap.set(p.dots, { autoAlpha: 0, scale: 0.3, transformOrigin: "50% 50%" });
              tl.to(p.dots, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(2)", stagger: 0.045 }, 0.2);
            }
            if (p.strokes.length) {
              tl.set(p.strokes, { opacity: 1, stagger: 0.14 }, 0.2).to(
                p.strokes,
                // autoRound: false: the end unit resolves to px and GSAP would round 1px → 0px in one jump.
                { strokeDashoffset: 0, autoRound: false, duration: 1, ease: "power2.inOut", stagger: 0.14 },
                "<",
              );
            }
            if (p.accents.length) {
              const at = p.strokes.length ? ">-0.25" : 0.3;
              tl.set(p.accents, { opacity: 1, stagger: 0.1 }, at).to(
                p.accents,
                { strokeDashoffset: 0, autoRound: false, duration: 0.6, ease: "power2.out", stagger: 0.1 },
                "<",
              );
            }
          });
        }) as (batch: Element[]) => void;

        // IntersectionObserver instead of ScrollTrigger.batch: no forced layout per item on mount.
        const stop = observeOnce(pending, draw, "0px 0px -12% 0px");
        return () => {
          stop();
          root.removeAttribute(ARMED);
          lines.forEach((s) => {
            s.removeAttribute("pathLength");
            s.removeAttribute("data-draw-line");
          });
        };
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <Tag ref={ref} className={className} data-draw-root>
      {children}
    </Tag>
  );
}
