"use client";

import { useEffect, useRef } from "react";
import { getLenis } from "@/lib/gsap";

const DESKTOP = "(min-width: 1024px)";

/** Reads --header-h (px) from :root. */
function headerHeight() {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
  return Number.isFinite(v) ? v : 72;
}

/**
 * The footer curtain (SPEC §3.9). A leaf inside <footer>: measures on mount and whenever the
 * footer or the window resizes (ResizeObserver + matchMedia), and sets html[data-curtain] when the
 * viewport is ≥1024 and the whole footer fits under the masthead (offsetHeight ≤ innerHeight −
 * header − 24). CSS (chrome.css) then makes <main> an opaque layer above a sticky footer, so the
 * footer is revealed from beneath. No CLS: the footer is off-screen and sticky moves no layout.
 *
 * Focus (WCAG 2.4.11): while the curtain is on, focus entering the footer scrolls to the document
 * end at once (Lenis immediate, else window.scrollTo), so a focused footer link is never covered.
 * Not motion: it stays on under reduced motion.
 */
export default function FooterCurtain() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = ref.current?.closest("footer");
    if (!footer) return;
    const root = document.documentElement;
    const mq = window.matchMedia(DESKTOP);
    let on = false;
    let frame = 0;

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = mq.matches && footer.offsetHeight <= window.innerHeight - headerHeight() - 24;
        if (next === on) return;
        on = next;
        root.toggleAttribute("data-curtain", on);
      });
    };
    const onFocusIn = () => {
      if (!on) return;
      const max = document.documentElement.scrollHeight;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(max, { immediate: true, force: true });
      else window.scrollTo(0, max);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(footer);
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    footer.addEventListener("focusin", onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
      footer.removeEventListener("focusin", onFocusIn);
      root.removeAttribute("data-curtain");
    };
  }, []);

  return <span ref={ref} hidden />;
}
