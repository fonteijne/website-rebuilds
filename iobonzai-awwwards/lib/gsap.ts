"use client";

/**
 * The one place for GSAP in this site (SPEC §3.6). gsap-skills used: gsap-react (useGSAP + scope,
 * contextSafe), gsap-scrolltrigger (lazy plugin, refresh rules), gsap-performance (idle setup,
 * no ScrollTrigger during hydration, transform/opacity only).
 *
 * Static imports: only `gsap` and `@gsap/react`. ScrollTrigger and SplitText are loaded on demand
 * (loadScrollTrigger / loadSplitText: their own chunks, memoised, registered once). No file in
 * this project may statically import gsap/ScrollTrigger, gsap/SplitText, gsap/DrawSVGPlugin or
 * lenis; `import type` is fine. DrawSVG is not used at all (pathLength="1" + strokeDashoffset).
 *
 * Import gsap, useGSAP, useScrollFx, useIdleGSAP, MQ, DUR, EASE, STAGGER and motionAllowed from here.
 */
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { ScrollTrigger as ScrollTriggerPlugin } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextPlugin } from "gsap/SplitText";
import type Lenis from "lenis";
import type { RefObject } from "react";
import { useMotion } from "@/components/providers/MotionProvider";
import { FX_LITE } from "@/lib/flags";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
}

/* ------------------------------------------------------------------ */
/* Tokens (mirror the CSS tokens in app/globals.css, SPEC §2.6)        */
/* ------------------------------------------------------------------ */

/** Durations in seconds: --dur-ui / --dur-reveal / --dur-panel / --dur-intro. */
export const DUR = { ui: 0.3, reveal: 0.9, panel: 0.7, intro: 1.0 } as const;
/** Eases: out = the signature (--ease-out-expo), inOut = wipes and crossfades (--ease-brand). Scrubs use "none". */
export const EASE = { out: "expo.out", inOut: "power2.inOut" } as const;
/** Staggers in seconds: --stagger-line / --stagger-item / --stagger-rule. */
export const STAGGER = { line: 0.08, item: 0.06, rule: 0.04 } as const;

/** Shared media queries for gsap.matchMedia() and matchMedia(). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  fine: "(hover: hover) and (pointer: fine)",
  small: "(max-width: 639px)",
  mobile: "(max-width: 1023px)",
  desktop: "(min-width: 1024px)",
  sheets: "(min-width: 1024px) and (min-height: 48rem)",
  tallCard: "(min-width: 1024px) and (min-height: 66rem)",
} as const;

/** Duration multiplier: 0.8 on phones (MQ.small, below 640 px), else 1. Multiply DUR values by it. */
export function durScale(): number {
  return typeof window !== "undefined" && window.matchMedia(MQ.small).matches ? 0.8 : 1;
}

/** The OS asks for reduced motion (ignores the site toggle; see motionAllowed). */
export const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;

/** Motion is allowed: the OS does not ask for reduced motion and the site toggle is not off. */
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  return !prefersReducedMotion() && document.documentElement.getAttribute("data-motion") !== "off";
}

/** Scroll-linked effects are allowed: motionAllowed() and not the NEXT_PUBLIC_FX=lite kill switch. */
export function scrollFxAllowed(): boolean {
  return motionAllowed() && !FX_LITE;
}

/* ------------------------------------------------------------------ */
/* Deep links and idle scheduling (copied from site 1)                 */
/* ------------------------------------------------------------------ */

/**
 * True when `el` is (inside) the section the URL hash points to. `:target` only matches after a
 * real fragment navigation; Next.js client navigations (pushState) never set it, so also compare
 * with location.hash. Entrance animations skip themselves for deep-link targets, so the visitor
 * lands on visible content instead of watching it fade in.
 * Page-level wrappers don't count: the skip link's target (main#main), body, or anything that holds
 * several sections is not a link into one section.
 */
const isSectionTarget = (t: Element | null): t is Element =>
  !!t && !t.matches("html, body, main") && !t.querySelector("section ~ section");

/** The element the current hash points to, when it is a deep link into one section (else null). */
export function deepTarget(): Element | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.slice(1);
  if (!hash) return null;
  let id = hash;
  try {
    id = decodeURIComponent(hash);
  } catch {
    /* malformed escape: use the raw hash */
  }
  const targets = [document.querySelector(":target"), document.getElementById(id)];
  return targets.find(isSectionTarget) ?? null;
}

export function isDeepTarget(el: Element | null): boolean {
  if (!el || typeof window === "undefined") return false;
  // No hash, no deep link. Checked first: cheap, and most calls end here.
  if (!window.location.hash) return false;
  const t = deepTarget();
  return !!t && (t === el || t.contains(el) || el.contains(t));
}

/** Less idle time than this left in the frame: wait for the next idle period (see onIdle). */
const MIN_IDLE_MS = 8;

/**
 * Run `fn` when the main thread is idle (max `timeout` ms after this call). Returns a cancel
 * function. Deadline-aware: an idle sliver of 1-3 ms between two frames is skipped and the
 * callback re-queued, until a real idle period comes or the overall timeout runs out.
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
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 120);
  return () => window.clearTimeout(id);
}

/* ------------------------------------------------------------------ */
/* Lazy plugins + Lenis registry                                       */
/* ------------------------------------------------------------------ */

let lenisInstance: Lenis | null = null;
let scrollTrigger: typeof ScrollTriggerPlugin | null = null;
let scrollTriggerLoad: Promise<typeof ScrollTriggerPlugin> | null = null;
let unwire: (() => void) | null = null;

/** Lenis scroll → ScrollTrigger.update, once both exist (whichever arrives second wires it). */
function wire() {
  unwire?.();
  unwire = null;
  if (lenisInstance && scrollTrigger) unwire = lenisInstance.on("scroll", scrollTrigger.update);
}

/** Register (or clear with null) the running Lenis instance. Called by SmoothScroll only. */
export function setLenis(l: Lenis | null) {
  lenisInstance = l;
  wire();
}

/** The running Lenis instance, or null (not loaded yet, motion off, touch-only). Outside React. */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/** ScrollTrigger if it has been loaded already, else null (never triggers a load). */
export function getScrollTrigger(): typeof ScrollTriggerPlugin | null {
  return scrollTrigger;
}

/**
 * ScrollTrigger on demand: one memoised import(), registered once, with
 * ignoreMobileResize (no full refresh on every address-bar show/hide). A failed load is
 * forgotten, so a later call retries.
 */
export function loadScrollTrigger(): Promise<typeof ScrollTriggerPlugin> {
  scrollTriggerLoad ??= import("gsap/ScrollTrigger").then(
    ({ ScrollTrigger }) => {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      scrollTrigger = ScrollTrigger;
      wire();
      return ScrollTrigger;
    },
    (error: unknown) => {
      scrollTriggerLoad = null;
      throw error;
    },
  );
  return scrollTriggerLoad;
}

let splitText: Promise<typeof SplitTextPlugin> | null = null;

/**
 * SplitText on demand (SplitHeading, ScrollWords): one memoised import(), registered once.
 * A failed load is forgotten, so a later call retries; callers show their text as is on reject.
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

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export type ContextSafe = <T extends Function>(func: T) => T;
type Scope = RefObject<Element | null> | Element | string;
type GSAPConfig = { scope?: Scope; dependencies?: unknown[]; revertOnUpdate?: boolean };
type IdleSetup = (context: gsap.Context, contextSafe: ContextSafe) => void | (() => void);

/**
 * useGSAP, but the setup runs in an idle callback instead of inside React's commit
 * (gsap-performance): each below-the-fold setup becomes its own short task after hydration.
 * The callback may return a cleanup; everything it creates is recorded in the same context and
 * reverted on unmount. Does not check motion itself (use matchMedia or useMotion()).
 */
export function useIdleGSAP(callback: IdleSetup, config: GSAPConfig) {
  return useGSAP((context, contextSafe) => {
    if (!contextSafe) return;
    const run = contextSafe(() => callback(context, contextSafe));
    return onIdle(run);
  }, config);
}

export type ScrollFxApi = {
  /** The loaded, registered ScrollTrigger. */
  ScrollTrigger: typeof ScrollTriggerPlugin;
  /** Wrap event handlers / async callbacks so what they create is reverted with this setup. */
  contextSafe: ContextSafe;
  /** The gsap.Context the setup runs in. */
  context: gsap.Context;
};
export type ScrollFxSetup = (api: ScrollFxApi) => void | (() => void);

/**
 * Scroll-linked effects (scrubs, sticky scenes). The only way to create a ScrollTrigger here.
 *
 * - Runs only when motion is allowed (useMotion(): OS + site toggle) and not FX_LITE. Otherwise
 *   nothing runs and the effect keeps its resting CSS state (= the reduced-motion state).
 * - Never during hydration: the setup waits for onIdle, then loadScrollTrigger(), then runs inside
 *   contextSafe, so every tween, ScrollTrigger and gsap.matchMedia() it creates is recorded in this
 *   hook's context and reverted on unmount, on a motion change and when `dependencies` change
 *   (revertOnUpdate). The setup may also return its own cleanup (e.g. `() => mm.revert()`).
 * - Create ScrollTriggers top to bottom (the setup order follows the DOM order of mounting).
 *
 * Usage:
 *   const ref = useRef<HTMLDivElement>(null);
 *   useScrollFx(({ ScrollTrigger }) => {
 *     const mm = gsap.matchMedia();
 *     mm.add(MQ.desktop, () => { gsap.to(".x", { xPercent: -20, ease: "none",
 *       scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.5 } }); });
 *     return () => mm.revert();
 *   }, { scope: ref });
 */
export function useScrollFx(
  setup: ScrollFxSetup,
  { scope, dependencies = [] }: { scope: RefObject<Element | null>; dependencies?: unknown[] },
) {
  const motion = useMotion();
  return useGSAP(
    (context, contextSafe) => {
      if (!motion || FX_LITE || !contextSafe) return;
      let alive = true;
      let cleanup: void | (() => void);
      const run = contextSafe((ST: typeof ScrollTriggerPlugin) => {
        if (!alive) return;
        cleanup = setup({ ScrollTrigger: ST, contextSafe, context });
      }) as (ST: typeof ScrollTriggerPlugin) => void;
      const cancel = onIdle(() => {
        if (!alive) return;
        loadScrollTrigger().then(run, () => {});
      });
      return () => {
        alive = false;
        cancel();
        if (typeof cleanup === "function") cleanup();
      };
    },
    { scope, dependencies: [motion, ...dependencies], revertOnUpdate: true },
  );
}

export { gsap, useGSAP };
