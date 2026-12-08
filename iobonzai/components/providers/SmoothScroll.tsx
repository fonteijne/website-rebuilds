"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);
/** Lenis-instantie (null bij reduced motion / vóór mount). Gebruik voor stop()/start() in menu's en modals. */
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis aangedreven door gsap.ticker: één frame-loop voor smooth scroll én ScrollTrigger.
 *
 * Bewust de vanilla `new Lenis()` ín het effect (patroon uit brandagency), niet
 * <ReactLenis ref> + `ref.current.lenis` in een effect: die ref is bij de eerste
 * effect-run nog leeg (ReactLenis maakt zijn instantie in een eigen effect + state),
 * waardoor de ticker nooit gekoppeld werd terwijl Lenis het muiswiel wél afving
 * (zie commit 2853296 in uitleg-modelwissel).
 *
 * Touch blijft native (syncTouch: false). Bij prefers-reduced-motion geen Lenis.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    // Tells the failsafe in app/layout.tsx that the app hydrated (keep the .js reveal styles).
    document.documentElement.setAttribute("data-fx", "");
    if (prefersReducedMotion()) return;

    const instance = new Lenis({
      autoRaf: false, // aangedreven door gsap.ticker hieronder
      lerp: 0.1,
      syncTouch: false,
      // Anchor links: Lenis already subtracts html's scroll-padding-top (88px in globals.css) and
      // the target's own scroll-margin-top, so no extra offset here (that landed anchors 176px low).
      anchors: true,
      stopInertiaOnNavigate: true,
    });

    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    setLenis(instance);

    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  // Fonts kunnen na de eerste paint de layout verschuiven: één refresh zodra ze binnen zijn.
  // Daarna: als de paginahoogte verandert (FAQ open/dicht, lazy beelden, formulierfouten)
  // één gedebouncede refresh, zodat latere triggers niet te vroeg of te laat vuren.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    let last = document.body.scrollHeight;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // Alleen bij een echte routewissel (niet bij mount: dat zou /#demo-deeplinks breken).
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    // With a hash (e.g. /#faq from a subpage) Next has already scrolled to the target natively;
    // Lenis picks that position up. Only reset to the top for plain route changes.
    const hash = window.location.hash;
    if (!hash) lenis?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (!hash || !lenis) return;
      // Safety net: re-align after the refresh in case pin spacing shifted the layout.
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        lenis.resize();
        lenis.scrollTo(el, { immediate: true, force: true });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
