"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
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
 * - onzichtbare kopie van de eindwaarde die de breedte reserveert → geen layout shift.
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

  // Starts when the number enters the viewport (IntersectionObserver: no layout read on mount).
  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || !contextSafe || prefersReducedMotion()) return;
      const obj = { v: from };
      const render = () => {
        el.textContent = prefix + fmt.format(obj.v) + suffix;
      };
      render();
      const count = contextSafe(() => {
        gsap.to(obj, { v: to, duration, ease: "expo.out", onUpdate: render });
      });
      return observeOnce([el], () => count());
    },
    { scope: ref },
  );

  return (
    <span className={`relative inline-grid tabular-nums ${className}`}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {final}
      </span>
      <span ref={ref} aria-hidden="true" className="col-start-1 row-start-1 text-right">
        {final}
      </span>
    </span>
  );
}
