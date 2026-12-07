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
    if (prefersReducedMotion()) return;

    const instance = new Lenis({
      autoRaf: false, // aangedreven door gsap.ticker hieronder
      lerp: 0.1,
      syncTouch: false,
      anchors: { offset: -88 }, // hoogte van de vaste header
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
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  // Alleen bij een echte routewissel (niet bij mount: dat zou /#demo-deeplinks breken).
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    lenis?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
