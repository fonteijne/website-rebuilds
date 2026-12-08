"use client";

/**
 * Scroll-linked marquee rows (gsap-skills: gsap-scrolltrigger, gsap-performance).
 *
 * Children marked [data-band-row] move horizontally while the band crosses the viewport:
 * one ScrollTrigger (scrub 0.5) drives one timeline that tweens each row's xPercent between
 * -offset and -(offset + distance). Rows with data-dir="right" run the opposite way.
 * No continuous loop: nothing moves (or runs) unless the page scrolls.
 *
 * Transform only; rows are composited layers, so scrubbing never repaints the text.
 * Reduced motion: rows are parked at the middle of their range, static.
 *
 * The parent must clip horizontally (overflow-hidden); rows are wider than the viewport.
 */
import { useRef, type ReactNode } from "react";
import { gsap, useIdleGSAP, MQ } from "@/lib/gsap";

type Props = {
  children: ReactNode;
  className?: string;
  /** Start offset in % of the row width (keeps the left edge off-screen). */
  offset?: number;
  /** Travel in % of the row width over the whole pass through the viewport. */
  distance?: number;
};

export default function ScrollBand({ children, className = "", offset = 2, distance = 10 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useIdleGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-band-row]"));
      if (!rows.length) return;

      const near = -offset;
      const far = -(offset + distance);
      const mm = gsap.matchMedia();

      mm.add(MQ.reduce, () => {
        gsap.set(rows, { xPercent: (near + far) / 2 });
      });

      mm.add(MQ.motion, () => {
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
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
