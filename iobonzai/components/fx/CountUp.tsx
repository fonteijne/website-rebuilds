"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

type Props = {
  to: number;
  from?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  locale?: string;
};

/**
 * GSAP-port van React Bits' CountUp (brandagency/components/fx/CountUp.tsx), met:
 * - eindwaarde in de server-HTML (SEO, no-JS, reduced motion);
 * - sr-only eindwaarde + aria-hidden teller, zodat screenreaders nooit "0" lezen;
 * - onzichtbare kopie van de eindwaarde die de breedte reserveert → geen layout shift;
 * - de eindwaarde blijft staan tot de telling echt start: pas dan gaat hij terug naar `from`.
 *   Een stat die (nog) niet in beeld is gescrold of een deeplink (/#problem, isDeepTarget) toont
 *   dus nooit "0%". Start samen met de Reveal van het eigen [data-reveal-item] (de kaart), zodat
 *   de eindwaarde niet even zichtbaar is en dan naar 0 springt;
 * - performance (gsap-performance): alleen een DOM-write als het afgeronde getal verandert, en de
 *   teller heeft `contain: size layout`, zodat zijn grootte uit de gridcel komt (de onzichtbare
 *   kopie) en een nieuwe tekst per frame de layout eromheen niet opnieuw laat berekenen.
 */
export default function CountUp({
  to,
  from = 0,
  duration = 1.8,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
  locale = "en-US",
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const final = prefix + fmt.format(to) + suffix;

  // Starts when the number (or the card it reveals with) enters the viewport
  // (IntersectionObserver: no layout read on mount).
  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || prefersReducedMotion() || isDeepTarget(el)) return;
      const obj = { v: from };
      let shown = el.textContent;
      const render = () => {
        const text = prefix + fmt.format(obj.v) + suffix;
        if (text === shown) return; // same rounded value: skip the write (and the relayout)
        shown = text;
        el.textContent = text;
      };
      const count = contextSafe(() => {
        render(); // back to `from` only now: until here the server value stays visible
        gsap.to(obj, { v: to, duration, ease: "expo.out", onUpdate: render });
      });
      const trigger = el.closest("[data-reveal-item]") ?? el;
      return observeOnce([trigger], () => count());
    },
    { scope: ref },
  );

  return (
    <span className={`relative inline-grid tabular-nums ${className}`}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {final}
      </span>
      {/* Size containment: sized by the grid cell (the invisible copy), so the per-frame text
          changes stay inside this box. It is stretched to the cell, as before. */}
      <span ref={ref} aria-hidden="true" className="col-start-1 row-start-1 text-right [contain:size_layout]">
        {final}
      </span>
    </span>
  );
}
