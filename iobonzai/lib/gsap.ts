"use client";

/**
 * Eén plek waar GSAP-plugins worden geregistreerd; importeer gsap, ScrollTrigger,
 * DrawSVGPlugin en useGSAP altijd vanaf hier (gsap-skills: gsap-react, gsap-scrolltrigger,
 * gsap-plugins). Voeg alleen plugins toe die echt gebruikt worden.
 *
 * Uitzondering: SplitText wordt alleen op de homepage gebruikt (SplitHeading, ScrollWords) en
 * registreert zich in die modules zelf. Zo zit het niet in de gedeelde chunk die /demo,
 * /get-in-touch en de juridische pagina's ook laden (gsap-performance). DrawSVG blijft hier:
 * het formulier (form-kit) gebruikt het ook op /demo en /get-in-touch.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Adresbalk op telefoons: geen volledige refresh (sprong) bij elke richtingwissel.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Gedeelde media queries voor gsap.matchMedia() (mobile first: zware effecten zijn opt-in). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  fine: "(hover: hover) and (pointer: fine)",
  small: "(max-width: 639px)",
  desktop: "(min-width: 1024px)",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;

/**
 * True when `el` is (inside) the section the URL hash points to. `:target` only matches after a
 * real fragment navigation; Next.js client navigations (pushState) never set it, so also compare
 * with location.hash. Entrance animations skip themselves for deep-link targets, so the visitor
 * lands on visible content instead of watching it fade in.
 */
export function isDeepTarget(el: Element | null): boolean {
  if (!el || typeof window === "undefined") return false;
  if (el.closest(":target") || el.querySelector(":target")) return true;
  const hash = window.location.hash.slice(1);
  if (!hash) return false;
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch {
    /* malformed escape: use the raw hash */
  }
  const target = document.getElementById(id);
  return !!target && (target === el || target.contains(el) || el.contains(target));
}

/**
 * Run `fn` when the main thread is idle (max `timeout` ms later). Returns a cancel function.
 * Safari has no requestIdleCallback: a short timeout keeps the work out of the hydration task.
 */
export function onIdle(fn: () => void, timeout = 800): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(() => fn(), { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 120);
  return () => window.clearTimeout(id);
}

type ContextSafe = <T extends Function>(func: T) => T;
type IdleSetup = (context: gsap.Context, contextSafe: ContextSafe) => void | (() => void);
type GSAPConfig = { scope?: { current: Element | null } | Element | string; dependencies?: unknown[]; revertOnUpdate?: boolean };

/**
 * useGSAP, but the setup runs in an idle callback instead of inside React's commit
 * (gsap-performance). Every ScrollTrigger measures the layout when it is created; doing that
 * for all below-the-fold sections during hydration made one 500+ ms long task on a throttled
 * phone. Deferred, each section's setup is its own short task.
 * Use it for below-the-fold effects only. The callback may return a cleanup, as with useGSAP;
 * animations and matchMedia created in it are recorded in the same context and reverted on unmount.
 */
export function useIdleGSAP(callback: IdleSetup, config: GSAPConfig) {
  return useGSAP((context, contextSafe) => {
    if (!contextSafe) return;
    const run = contextSafe(() => callback(context, contextSafe));
    return onIdle(run);
  }, config);
}

export { gsap, ScrollTrigger, DrawSVGPlugin, useGSAP };
