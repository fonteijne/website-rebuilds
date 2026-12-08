"use client";

/**
 * Eén plek waar GSAP-plugins worden geregistreerd; importeer gsap, ScrollTrigger,
 * DrawSVGPlugin en useGSAP altijd vanaf hier (gsap-skills: gsap-react, gsap-scrolltrigger,
 * gsap-plugins). Voeg alleen plugins toe die echt gebruikt worden.
 *
 * Uitzondering: SplitText wordt alleen op de homepage gebruikt (SplitHeading, ScrollWords) en
 * wordt pas geladen als het nodig is (loadSplitText hieronder: een eigen chunk via import(), geen
 * statische import). Zo zit het niet in de gedeelde chunk en ook niet in de hydratie
 * (gsap-performance). DrawSVG blijft hier: het formulier (form-kit) gebruikt het ook op /demo en
 * /get-in-touch.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import type { SplitText as SplitTextPlugin } from "gsap/SplitText";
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
 * Page-level wrappers don't count: the skip link's target (main#main), body, or anything that holds
 * several sections is not a link into one section, and treating it as one switched off every
 * entrance on the page (/#main after a reload or Back).
 */
const isSectionTarget = (t: Element | null): t is Element =>
  !!t && !t.matches("html, body, main") && !t.querySelector("section ~ section");

export function isDeepTarget(el: Element | null): boolean {
  if (!el || typeof window === "undefined") return false;
  // No hash, no deep link (a :target left over from an earlier fragment doesn't count). Checked
  // first: every entrance calls this at mount, and a document-wide :target query per call added
  // up inside the hydration task.
  const hash = window.location.hash.slice(1);
  if (!hash) return false;
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch {
    /* malformed escape: use the raw hash */
  }
  const targets = [document.querySelector(":target"), document.getElementById(id)];
  return targets.some((t) => isSectionTarget(t) && (t === el || t.contains(el) || el.contains(t)));
}

/** Less idle time than this left in the frame: wait for the next idle period (see onIdle). */
const MIN_IDLE_MS = 8;

/**
 * Run `fn` when the main thread is idle (max `timeout` ms after this call). Returns a cancel function.
 * Deadline-aware: Chrome also calls back with only 1-3 ms of idle time left (between two frames),
 * and the setups queued here take longer than that, so they would run as long tasks right before
 * the next frame. Such a sliver is skipped and the callback re-queued, until a real idle period
 * comes or the overall timeout (counted from the first request) runs out.
 * Safari has no requestIdleCallback: a short timeout keeps the work out of the hydration task.
 */
export function onIdle(fn: () => void, timeout = 800): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const until = performance.now() + timeout;
    let id = 0;
    const run = (deadline: IdleDeadline) => {
      const left = until - performance.now();
      if (!deadline.didTimeout && left > 0 && deadline.timeRemaining() < MIN_IDLE_MS) {
        id = window.requestIdleCallback(run, { timeout: left });
        return;
      }
      fn();
    };
    id = window.requestIdleCallback(run, { timeout });
    // Cancels whichever request is queued at that moment (re-queues get a new id).
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 120);
  return () => window.clearTimeout(id);
}

let splitText: Promise<typeof SplitTextPlugin> | null = null;

/**
 * SplitText on demand (home page only: SplitHeading, ScrollWords). One shared, memoised import():
 * the plugin is its own chunk, fetched and evaluated outside the hydration task, and registered
 * once. A failed load is forgotten, so a later call retries; callers show their text as is when
 * it rejects.
 */
export function loadSplitText(): Promise<typeof SplitTextPlugin> {
  splitText ??= import("gsap/SplitText").then(
    ({ SplitText }) => {
      gsap.registerPlugin(SplitText);
      return SplitText;
    },
    (error: unknown) => {
      splitText = null;
      throw error;
    },
  );
  return splitText;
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
