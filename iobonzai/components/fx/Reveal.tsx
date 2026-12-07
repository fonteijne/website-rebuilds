"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Verplaatsing in px op desktop; telefoons krijgen 60%. */
  y?: number;
  stagger?: number;
  "aria-labelledby"?: string;
};

/**
 * Fade-up voor blokken (brandagency Reveal + amaezin matchMedia).
 * Kinderen met [data-reveal-item] komen gestaggerd binnen via ScrollTrigger.batch
 * (één trigger-set voor gelijke items); anders animeert het hele blok.
 * Zonder JS of bij reduced motion is alles direct zichtbaar (zie globals.css).
 */
export default function Reveal({ as: Tag = "div", children, className, id, y = 32, stagger = 0.08, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-item]"));
      const targets = items.length ? items : [root];

      const mm = gsap.matchMedia();
      mm.add({ reduce: MQ.reduce, small: MQ.small }, (ctx) => {
        const { reduce, small } = ctx.conditions as { reduce: boolean; small: boolean };
        gsap.set(root, { autoAlpha: 1 });
        if (reduce) {
          gsap.set(targets, { autoAlpha: 1, y: 0 });
          return;
        }
        gsap.set(targets, { autoAlpha: 0, y: small ? Math.round(y * 0.6) : y });
        ScrollTrigger.batch(targets, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: small ? 0.75 : 1, stagger, ease: "power3.out", overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-reveal {...rest}>
      {children}
    </Tag>
  );
}
