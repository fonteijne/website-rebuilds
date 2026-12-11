"use client";

/**
 * Scroll-linked marquee rows (site 1's ScrollBand on useScrollFx; gsap-skills:
 * gsap-scrolltrigger, gsap-performance).
 *
 * Children marked [data-band-row] move horizontally while the band crosses the viewport: one
 * ScrollTrigger (scrub 0.5) drives one timeline that tweens each row's xPercent between -offset
 * and -(offset + distance). Rows with data-dir="right" run the opposite way. Below 1024 px the
 * travel is halved. No loop: nothing moves unless the page scrolls. Transform only.
 *
 * Resting state (no motion, FX_LITE, before the idle setup): rows at their CSS position. Give the
 * rows a static transform in CSS if they need one (e.g. the middle of their range); GSAP takes
 * over while the effect runs and reverts to it after.
 *
 * The parent must clip horizontally (overflow: clip); rows are wider than the viewport.
 */
import { useRef, type ReactNode } from "react";
import { useScrollFx, MQ } from "@/lib/motion";

type Props = {
  children: ReactNode;
  className?: string;
  /** Start offset in % of the row width (keeps the left edge off-screen). */
  offset?: number;
  /** Travel in % of the row width over the whole pass through the viewport (≥1024; half below). */
  distance?: number;
};

export default function ScrollBand({ children, className = "", offset = 2, distance = 10 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useScrollFx(
    ({ gsap }) => {
      const root = ref.current;
      if (!root) return;
      const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-band-row]"));
      if (!rows.length) return;
      const mm = gsap.matchMedia();
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (ctx) => {
        const travel = ctx.conditions?.desktop ? distance : distance / 2;
        const near = -offset;
        const far = -(offset + travel);
        const tl = gsap.timeline({
          defaults: { ease: "none", force3D: true },
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
        rows.forEach((row) => {
          const right = row.dataset.dir === "right";
          tl.fromTo(row, { xPercent: right ? far : near }, { xPercent: right ? near : far }, 0);
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [offset, distance] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
