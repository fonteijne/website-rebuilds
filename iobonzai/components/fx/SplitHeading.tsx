"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, MQ } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  id?: string;
  type?: "lines" | "words" | "chars";
  delay?: number;
  start?: string;
};

/**
 * Gemaskeerde tekst-reveal met GSAP SplitText (gebaseerd op React Bits' SplitText;
 * patroon van amaezin-design/src/components/SplitHeading.tsx).
 * - Synchroon binnen useGSAP + matchMedia: geen document.fonts.ready-callback nodig,
 *   want autoSplit herberekent zelf zodra fonts geladen zijn of de breedte wijzigt.
 * - Animatie wordt in onSplit gemaakt en geretourneerd, zodat SplitText hem bij een
 *   re-split opruimt en de voortgang synchroon houdt.
 * - Reduced motion: alleen zichtbaar maken, geen split.
 * - SplitText (aria: "auto") zet een aria-label op het element en aria-hidden op de delen.
 *
 * Niet gebruiken voor de hero-H1 (LCP): die blijft server-zichtbaar en krijgt hooguit
 * een CSS-keyframe (zie .hero-line in globals.css).
 */
export default function SplitHeading({
  as: Tag = "h2",
  children,
  className = "",
  id,
  type = "lines",
  delay = 0,
  start = "top 85%",
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(MQ.reduce, () => {
        gsap.set(el, { autoAlpha: 1 });
      });

      mm.add(MQ.motion, () => {
        const split = SplitText.create(el, {
          type: type === "lines" ? "lines" : `lines, ${type}`,
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            gsap.set(el, { autoAlpha: 1 });
            const targets = type === "chars" ? self.chars : type === "words" ? self.words : self.lines;
            return gsap.from(targets, {
              yPercent: 110,
              duration: type === "chars" ? 0.9 : 1.05,
              ease: "expo.out",
              stagger: type === "chars" ? 0.02 : type === "words" ? 0.05 : 0.09,
              delay,
              scrollTrigger: { trigger: el, start, once: true },
            });
          },
        });
        return () => split.revert();
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} className={className} data-split>
      {children}
    </Tag>
  );
}
