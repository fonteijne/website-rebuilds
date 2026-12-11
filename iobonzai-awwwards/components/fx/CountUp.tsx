"use client";

import { useRef } from "react";
import { useLazyGSAP, isDeepTarget, EASE } from "@/lib/motion";
import { observeOnce } from "@/lib/inview";
import { useMotion } from "@/components/providers/MotionProvider";

type Props = {
  to: number;
  from?: number;
  duration?: number;
  /** Seconds between entering the viewport and the start of the count (e.g. after a Reveal). */
  delay?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  locale?: string;
};

/**
 * Copied from site 1 (iobonzai). Changes for this site: motion from useMotion() (OS + the site
 * toggle; a change reverts to the final value, revertOnUpdate), default duration 1.2 s expo.out
 * (SPEC §4.3), and the start trigger is the nearest [data-inview] ancestor (InViewRoot reveal)
 * instead of [data-reveal-item]. No ScrollTrigger (IntersectionObserver via lib/inview).
 * gsap-skills: gsap-react (useGSAP + scope, contextSafe), gsap-performance.
 *
 * GSAP-port van React Bits' CountUp (brandagency/components/fx/CountUp.tsx), met:
 * - eindwaarde in de server-HTML (SEO, no-JS, reduced motion);
 * - sr-only eindwaarde + aria-hidden teller, zodat screenreaders nooit "0" lezen;
 * - onzichtbare kopie van de eindwaarde die de breedte reserveert → geen layout shift;
 * - de eindwaarde blijft staan tot het getal in beeld komt: pas dan gaat hij terug naar `from`.
 *   Een stat die (nog) niet in beeld is gescrold of een deeplink (/#problem, isDeepTarget) toont
 *   dus nooit "0%". De terugzet gebeurt in hetzelfde frame als de start van de Reveal van het eigen
 *   [data-reveal-item] (de kaart staat dan nog op opacity 0), dus de eindwaarde springt nooit
 *   zichtbaar naar 0. Met `delay` begint de telling pas daarna (Problem: als de kaart grotendeels is ingefade),
 *   zodat de tekstwrites per frame niet met de hele fade-in samenvallen. Krijgt de kaart eerder
 *   focus (Tab naar de bronlink), dan blijft de eindwaarde staan;
 * - performance (gsap-performance): alleen een DOM-write als het afgeronde getal verandert (de
 *   tekstnode krijgt nieuwe data, er komt geen nieuwe node), en de teller ligt absoluut over de
 *   onzichtbare kopie (die de breedte bepaalt) met `contain: size layout`, in een inline-block en
 *   niet in een grid: Chrome maakt een grid-kind (ook een absoluut) nooit een relayout boundary.
 *   Zo herberekent een nieuwe tekst per frame alleen de teller zelf, niet de layout van het hele
 *   document.
 */
/**
 * Number formatting without Intl during render/hydration: the first Intl constructor on a page pays
 * the one-time ICU data load (55-75 ms at 4x CPU, measured), which landed in the hydration task.
 * For en-US and |n| < 1000 (every stat on this site) toFixed gives exactly Intl's output (no
 * grouping separator); anything else falls back to a lazily created Intl.NumberFormat.
 */
function makeFormat(locale: string, decimals: number) {
  let intl: Intl.NumberFormat | null = null;
  return (n: number) => {
    if (locale === "en-US" && Math.abs(n) < 1000) return n.toFixed(decimals);
    intl ??= new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return intl.format(n);
  };
}

export default function CountUp({
  to,
  from = 0,
  duration = 1.2,
  delay = 0,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
  locale = "en-US",
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const motion = useMotion();
  const format = makeFormat(locale, decimals);
  const final = prefix + format(to) + suffix;

  // Starts when the number (or the card it reveals with) enters the viewport
  // (IntersectionObserver: no layout read on mount).
  useLazyGSAP(
    (_ctx, contextSafe, gsap) => {
      const el = ref.current;
      if (!el || !contextSafe || !motion || isDeepTarget(el)) return;
      const obj = { v: from };
      let shown = el.textContent;
      const render = () => {
        const text = prefix + format(obj.v) + suffix;
        if (text === shown) return; // same rounded value: skip the write (and the relayout)
        shown = text;
        const node = el.firstChild;
        if (node instanceof Text) node.data = text;
        else el.textContent = text;
      };
      const count = contextSafe(() => {
        render(); // back to `from` only now: until here the server value stays visible
        gsap.to(obj, { v: to, duration, delay, ease: EASE.out, onUpdate: render });
      });
      const trigger = el.closest("[data-inview]") ?? el;
      const stop = observeOnce([trigger], () => count());
      // Keyboard focus inside the card before it scrolled in (Tab to the source link): Reveal shows
      // the card at once, so keep the server value instead of resetting a visible number to 0.
      const keep = () => stop();
      trigger.addEventListener("focusin", keep, { once: true });
      return () => {
        stop();
        trigger.removeEventListener("focusin", keep);
        // Back to the final value (a motion change or unmount mid-count).
        const node = el.firstChild;
        if (node instanceof Text) node.data = final;
        else el.textContent = final;
      };
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <span className={`relative inline-block tabular-nums ${className}`}>
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="invisible">
        {final}
      </span>
      {/* Out of flow over the invisible copy (same box as the former grid cell) + size/layout
          containment: a relayout boundary, so the per-frame text changes stay inside this box.
          Left-aligned: the growing text keeps its start point (right-aligned, each extra digit
          counted as a layout shift). The final text fills the box exactly either way. */}
      <span ref={ref} aria-hidden="true" className="absolute inset-0 text-left [contain:size_layout]">
        {final}
      </span>
    </span>
  );
}
