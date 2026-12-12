"use client";

import { useEffect, useRef } from "react";
import { getLenis } from "@/lib/motion";

const DESKTOP = "(min-width: 1024px)";

/** Reads --header-h (px) from :root. */
function headerHeight() {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h"));
  return Number.isFinite(v) ? v : 72;
}

/**
 * The footer curtain (SPEC §3.9). A leaf inside <footer>: measures on mount and whenever the
 * footer, <main> or the window resizes (ResizeObserver + matchMedia), and sets html[data-curtain]
 * when the viewport is ≥1024, the whole footer fits under the masthead (offsetHeight ≤ innerHeight −
 * header − 24), <main> ends at or below the first viewport and the end of <main> is near. CSS
 * (chrome.css) then makes <main> an opaque layer above a sticky footer, so the footer is revealed
 * from beneath.
 *
 * Short pages (the 404, /get-in-touch at 1920 × 1080): <main> ends inside the first viewport, so a
 * sticky footer would show only its bottom slice (the copyright line) under the content at load.
 * They keep the footer in normal flow and show it from its tagline.
 *
 * "Near": the zero-height marker Footer renders between <main> and <footer> is within one viewport
 * below the screen (IntersectionObserver, rootMargin 100 % at the bottom). A sticky footer sits in
 * the viewport the whole time (behind <main>), and the Layout Instability API ignores occlusion: any
 * reflow of the hidden footer (the font swap, a resize) would count as CLS at the top of the page.
 * Off until near, the footer stays in normal flow, off-screen. It flips while the footer is still
 * a viewport away, so the switch itself is never visible.
 *
 * Focus (WCAG 2.4.11): while the curtain is on, focus entering the footer scrolls to the document
 * end at once (Lenis immediate, else window.scrollTo), so a focused footer link is never covered.
 * Not motion: it stays on under reduced motion.
 */
export default function FooterCurtain() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = ref.current?.closest("footer");
    const main = document.getElementById("main");
    if (!footer) return;
    const root = document.documentElement;
    const mq = window.matchMedia(DESKTOP);
    const sentinel = footer.previousElementSibling?.matches("[data-curtain-sentinel]")
      ? footer.previousElementSibling
      : null;
    // No marker (or no IntersectionObserver): the old rule, always near.
    let near = !sentinel || !("IntersectionObserver" in window);
    let on = false;
    let frame = 0;

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next =
          near &&
          mq.matches &&
          footer.offsetHeight <= window.innerHeight - headerHeight() - 24 &&
          (!main || main.getBoundingClientRect().bottom + window.scrollY >= window.innerHeight);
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
    const io =
      sentinel && "IntersectionObserver" in window
        ? new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting === near) return;
              near = entry.isIntersecting;
              measure();
            },
            { rootMargin: "0px 0px 100% 0px" },
          )
        : null;
    if (sentinel) io?.observe(sentinel);
    const ro = new ResizeObserver(measure);
    ro.observe(footer);
    if (main) ro.observe(main);
    window.addEventListener("resize", measure);
    mq.addEventListener("change", measure);
    footer.addEventListener("focusin", onFocusIn);
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      mq.removeEventListener("change", measure);
      footer.removeEventListener("focusin", onFocusIn);
      root.removeAttribute("data-curtain");
    };
  }, []);

  return <span ref={ref} hidden />;
}
