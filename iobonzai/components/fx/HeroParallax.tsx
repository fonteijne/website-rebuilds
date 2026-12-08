"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useIdleGSAP, MQ } from "@/lib/gsap";

/**
 * Subtle depth in the hero visual: the bonsai drifts slower than the mock while the hero
 * scrolls away. One scrubbed ScrollTrigger, desktop + fine pointer only, transform only.
 * Touch devices and reduced motion get a static composition.
 */
export default function HeroParallax({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(`${MQ.desktop} and ${MQ.motion}`, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top+=120", end: "bottom top", scrub: 0.4 },
        });
        tl.to("[data-parallax='tree']", { yPercent: 14 }, 0).to("[data-parallax='mock']", { yPercent: -8 }, 0);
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
