"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useIdleGSAP, MQ } from "@/lib/gsap";

/**
 * StepsTrack: the "How it works" connector (components/sections/HowItWorks.tsx).
 *
 * Renders the <ol> (children = server-rendered <li>s). Each step's icon lights up (cobalt glow,
 * opacity) when the line reaches it; the line segments between icons fill with scaleX on desktop
 * (horizontal, transform-origin left) and scaleY below lg (vertical line on the left). One
 * scrubbed timeline, no pin. Reduced motion: nothing runs, the server state is the finished one
 * (lines full, icons lit).
 */
export default function StepsTrack({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: `${MQ.desktop} and ${MQ.motion}`, compact: `(max-width: 1023px) and ${MQ.motion}` },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean; compact: boolean };
          const axis = desktop ? "scaleX" : "scaleY";
          const fills = gsap.utils.toArray<HTMLElement>(`[data-fill="${desktop ? "x" : "y"}"]`, el);
          const glows = gsap.utils.toArray<HTMLElement>("[data-step-glow]", el);
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: desktop
              ? { trigger: el, start: "top 75%", end: "center 45%", scrub: 0.6 }
              : { trigger: el, start: "top 65%", end: "bottom 65%", scrub: 0.6 },
          });
          // Step i lights at i; the segment after it fills from i + 0.15 to i + 0.95.
          // Glows scale as well, so GSAP composites them while they tween (no gradient repaint per frame).
          glows.forEach((glow, i) =>
            tl.fromTo(glow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" }, i),
          );
          fills.forEach((fill, i) => tl.fromTo(fill, { [axis]: 0 }, { [axis]: 1, duration: 0.8 }, i + 0.15));
        },
      );
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} role="list" className={className}>
      {children}
    </ol>
  );
}
