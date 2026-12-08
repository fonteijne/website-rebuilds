"use client";

/**
 * FloatingOrbs: the live site's "bubbles" (cyan ring, cobalt core, white sheen; pure CSS).
 * A GSAP yoyo timeline that only plays while its container is on screen (ScrollTrigger
 * onToggle) and never under reduced motion or below md.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger, useIdleGSAP, MQ } from "@/lib/gsap";

/** Per-orb drift (px / deg / s): small, slow, out of phase so the trio never moves in sync. */
const DRIFT = [
  { x: 5, y: -9, r: 10, d: 3.8 },
  { x: -4, y: 7, r: -10, d: 4.6 },
  { x: 6, y: -6, r: 8, d: 5.2 },
];

type OrbsProps = {
  /** One entry per orb: position + size utilities, e.g. "left-[60%] top-[18%] size-5". */
  orbs: string[];
  className?: string;
};

export default function FloatingOrbs({ orbs, className = "" }: OrbsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useIdleGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      // Orbs are display:none below md (CSS), so the loop only exists where they're visible.
      mm.add(`${MQ.motion} and (min-width: 768px)`, () => {
        const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut", repeat: -1, yoyo: true } });
        gsap.utils.toArray<HTMLElement>("[data-orb]", el).forEach((orb, i) => {
          const d = DRIFT[i % DRIFT.length];
          tl.to(orb, { x: d.x, y: d.y, duration: d.d }, 0).to(orb, { rotation: d.r, duration: d.d * 1.6 }, 0);
        });
        // Play only while on screen; pause (not kill) off-screen so it resumes where it was.
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive) tl.play();
            else tl.pause();
          },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {orbs.map((pos, i) => (
        <span
          key={i}
          data-orb
          className={`absolute hidden aspect-square rounded-full bg-cyan bg-linear-to-br from-white/20 to-transparent shadow-[0_0_22px_rgb(143_224_255/0.45)] md:block ${pos}`}
        >
          <span className="absolute left-[8%] top-[8%] size-[84%] rounded-full bg-cobalt bg-linear-to-br from-white/85 via-transparent via-55% to-transparent" />
        </span>
      ))}
    </div>
  );
}
