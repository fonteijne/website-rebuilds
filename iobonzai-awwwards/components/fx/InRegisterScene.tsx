"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { useScrollFx, getLenis, MQ } from "@/lib/motion";

type Props = {
  /** The scene DOM (server-rendered in components/sections/Problem.tsx): one `.stage` with the
   *  H3, the toggle, `.before` and `.after` (SPEC §4.3). */
  children: ReactNode;
  className?: string;
};

/** Reads a unitless custom property from an element's inline style (the slugs' --bx/--by/--br). */
const num = (el: Element, prop: string) => parseFloat((el as HTMLElement).style.getPropertyValue(prop)) || 0;

/**
 * "In Register", the signature scene of 01 The problem (SPEC §4.3): six AI-silo slugs scattered
 * off-grid snap into the grid on scroll, a cobalt layer bar joins them and the bonsai mark gathers
 * from its six dot clusters into the iO Bonzai hub.
 *
 * This client leaf is only the wrapper (`<div data-scene>`) + behaviour; the DOM is server-rendered
 * by Problem.tsx and passed as children (no copy, path data or markup in the JS bundle).
 *
 * Layout comes from SSR CSS only (app/styles/s-hero-problem.css), so the first paint is final:
 * - Stage mode (`:root.js` + fxl + ≥1024): 260svh wrapper, sticky stage (container-type: size),
 *   first paint = the scattered state (slugs offset by --bx cqw / --by cqh, --reg/--gather 1).
 * - Panels mode (everything else: below 1024, reduced motion, the site toggle off, FX lite, no JS):
 *   two editorial panels; below 1024 with motion the "With" panel plays once on enter (CSS
 *   transitions on [data-in], set by InViewRoot). 0 GSAP.
 *
 * Stage timeline (gsap-skills: gsap-scrolltrigger scrub + invalidateOnRefresh, gsap-timeline
 * positions, gsap-performance transform/opacity + 2 registered properties, gsap-react scoped):
 * created through useScrollFx (motion and not FX lite; onIdle → lazy ScrollTrigger, never during
 * hydration) inside gsap.matchMedia(MQ.desktop). 15 targets: 6 slugs, the slug list (--reg), the
 * bar, the hub (opacity, --gather), the hub's 2 text elements, the before-points list and the 3
 * after-points.
 *   0    → 0.15  hold (readable scattered state)
 *   0.15 → 0.65  slugs x/y/rotation → 0 (function-based from stage size, stagger 0.05); --reg 1 → 0
 *   0.6  → 0.8   bar scaleX 0 → 1; --gather 1 → 0; hub opacity 0 → 1; before-points 1 → 0.6
 *   T → T+0.08   hub text opacity 0 → 1, only once the growing bar is under it (the mark, ≤ 8 % of
 *                the bar, fades in with the hub). T = 0.6 + 0.2 × f, where f is the text's right
 *                edge + 16 px as a fraction of the bar's width, measured from the layout on every
 *                refresh (onRefreshInit), so it also holds for a larger default font size or a
 *                longer translation; never before 0.72 (the 16 px look: f ≈ 0.6 at 1024, ≈ 0.36
 *                at 1920) and at most 0.8 (the full bar). Opacity only, no clip-path.
 *   0.8  → 1     after-points opacity 0 → 1, y 16 → 0 (stagger amount 0.1)
 * The two registered properties are tweened on their smallest ancestors (--reg on the slug list,
 * --gather on the hub), not on the stage: an inherited property change restyles the element's whole
 * subtree every frame, and the stage subtree was ~1.5 ms of style per frame at 4× CPU.
 *
 * The toggle (two aria-pressed buttons, only displayed in stage mode): aria-pressed follows the
 * scroll progress (written in onUpdate only when it flips). A click scrolls to the scene's start
 * ("without") or end ("with"): immediately for keyboard activation (detail 0) or without Lenis,
 * else a 1.2 s Lenis scroll. Focus stays on the button (the stage is sticky).
 */
export default function InRegisterScene({ children, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollFx(
    ({ gsap }) => {
      const scene = ref.current;
      // The stage-mode CSS needs `:root.js` (the layout's 4 s failsafe may have removed it).
      if (!scene || !document.documentElement.classList.contains("js")) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.desktop, () => {
        const stage = scene.querySelector<HTMLElement>(".stage");
        const slugList = scene.querySelector(".slugs");
        const slugs = Array.from(scene.querySelectorAll<HTMLElement>(".slugs > .slug"));
        const bar = scene.querySelector(".layer-bar");
        const hub = scene.querySelector(".hub");
        const hubText = hub ? Array.from(hub.querySelectorAll(":scope > :not(.amark)")) : [];
        const beforePoints = scene.querySelector(".before-points");
        const afterPoints = Array.from(scene.querySelectorAll(".after-points > li"));
        const [toBefore, toAfter] = Array.from(scene.querySelectorAll<HTMLElement>("[data-scene-to]"));
        if (!stage || !slugList || !slugs.length || !bar || !hub || !beforePoints || !toBefore || !toAfter) return;

        let pressedAfter = false;
        const press = (after: boolean) => {
          pressedAfter = after;
          toBefore.setAttribute("aria-pressed", String(!after));
          toAfter.setAttribute("aria-pressed", String(after));
        };
        const sync = (progress: number) => {
          const after = progress >= 0.5;
          if (after !== pressedAfter) press(after);
        };

        // Function-based start offsets (re-read on every refresh: invalidateOnRefresh). The stage
        // has no padding, so its client box is the container box that cqw/cqh refer to in CSS.
        // y unit = clamp(0px, (100cqh - 330px) / 50, 1cqh), as in s-hero-problem.css (short stages).
        const yUnit = () => {
          const h = stage.clientHeight;
          return Math.max(0, Math.min((h - 330) / 50, h / 100));
        };
        const fromX = (_i: number, el: Element) => (num(el, "--bx") * stage.clientWidth) / 100;
        const fromY = (_i: number, el: Element) => num(el, "--by") * yUnit();
        const fromR = (_i: number, el: Element) => num(el, "--br");

        // The hub text fade's start from the bar geometry (see the timeline above). The bar scales
        // from its left edge (transform-origin 0 50 %), so its rect's left and its layout width do
        // not depend on the scale; a Range gives the text's ink extent, also when it wraps.
        let textFade: gsap.core.Animation | undefined;
        const range = document.createRange();
        const placeText = () => {
          const left = bar.getBoundingClientRect().left;
          const width = (bar as HTMLElement).offsetWidth;
          if (!width || !textFade) return;
          let right = left;
          for (const el of hubText) {
            range.selectNodeContents(el);
            right = Math.max(right, range.getBoundingClientRect().right);
          }
          const f = (right - left + 16) / width;
          textFade.startTime(Math.min(0.8, Math.max(0.72, 0.6 + 0.2 * f)));
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            // Before every refresh (resize, fonts): place the text fade. Returns nothing on purpose:
            // ScrollTrigger reverts an animation returned from onRefreshInit.
            onRefreshInit: () => {
              placeText();
            },
            onUpdate: (self) => sync(self.progress),
          },
        });
        tl.fromTo(slugs, { x: fromX, y: fromY, rotation: fromR }, { x: 0, y: 0, rotation: 0, duration: 0.25, stagger: 0.05 }, 0.15)
          .fromTo(slugList, { "--reg": 1 }, { "--reg": 0, duration: 0.5 }, 0.15)
          .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.2 }, 0.6)
          .fromTo(hub, { opacity: 0, "--gather": 1 }, { opacity: 1, "--gather": 0, duration: 0.2 }, 0.6)
          .fromTo(beforePoints, { opacity: 1 }, { opacity: 0.6, duration: 0.2 }, 0.6)
          .fromTo(afterPoints, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.1, stagger: { amount: 0.1 } }, 0.8)
          .fromTo(hubText, { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.72);
        textFade = tl.recent() as gsap.core.Tween; // the hubText fromTo just added
        sync(tl.scrollTrigger?.progress ?? 0);

        placeText();

        // matchMedia reverts the tweens and the ScrollTrigger; attributes are ours to reset.
        return () => press(false);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  /**
   * Toggle clicks (event delegation: the buttons are server-rendered children). The targets are
   * the ScrollTrigger's start ("top top") and end ("bottom bottom"), computed from the wrapper, so
   * they also work before the idle setup ran.
   */
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const button = (e.target as Element).closest<HTMLElement>("[data-scene-to]");
    const scene = ref.current;
    if (!button || !scene) return;
    const r = scene.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const y = button.dataset.sceneTo === "after" ? top + r.height - window.innerHeight : top;
    const lenis = getLenis();
    if (!lenis) window.scrollTo({ top: y });
    else if (e.detail === 0) lenis.scrollTo(y, { immediate: true });
    else lenis.scrollTo(y, { duration: 1.2 });
  };

  return (
    // Not interactive itself: the click handler only delegates the two native toggle buttons.
    <div ref={ref} data-scene className={`scene ${className}`} onClick={onClick}>
      {children}
    </div>
  );
}
