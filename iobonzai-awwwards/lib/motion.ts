"use client";

/**
 * The gsap-free half of the motion layer (SPEC §3.6). Everything that the layout chrome and the
 * page islands need at hydration lives here, so `gsap` and `@gsap/react` (~29 KB gz) are not part
 * of any route's first-load JS: tokens, media queries, motion checks, idle scheduling, the Lenis /
 * ScrollTrigger registry and the hooks that run GSAP code.
 *
 * GSAP itself stays in lib/gsap.ts (the only static `gsap` / `@gsap/react` import) and is loaded
 * with import() — after `load` + an idle period (loadGsapDeferred), or at once when an interaction
 * needs it (loadGsap). gsap-skills: gsap-react (context + scope + revert, contextSafe),
 * gsap-performance (nothing during hydration, idle setup), gsap-scrolltrigger (lazy plugin).
 *
 * The hooks mirror @gsap/react's useGSAP (a gsap.context() bound to `scope`, reverted on unmount
 * and when `dependencies` change), but the context is created once GSAP has loaded. The callback
 * gets the loaded `gsap` as its third argument, so its body reads like a useGSAP callback.
 */
import { useCallback, useEffect, useRef, type DependencyList, type RefObject } from "react";
import type { gsap as GSAP } from "gsap";
import type { ScrollTrigger as ScrollTriggerPlugin } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextPlugin } from "gsap/SplitText";
import type Lenis from "lenis";
import { useMotion } from "@/components/providers/MotionProvider";
import { FX_LITE } from "@/lib/flags";

export type Gsap = typeof GSAP;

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

/* ------------------------------------------------------------------ */
/* Deep links and idle scheduling (copied from site 1)                 */
/* ------------------------------------------------------------------ */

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
/* Lazy GSAP                                                           */
/* ------------------------------------------------------------------ */

/**
 * Fail open when a lazy motion chunk (GSAP, ScrollTrigger, SplitText) cannot load: the start states
 * it would undo (reveals, the problem scene's stage mode, split headings) are all gated on
 * `:root.js`, so drop html.js like the layout's 4 s failsafe does. Every gated element then shows in
 * its static, readable state. Called from every lazy loader's rejection path.
 */
export function failOpen() {
  if (typeof document !== "undefined") document.documentElement.classList.remove("js");
}

type GsapModule = typeof import("@/lib/gsap");
let gsapModule: GsapModule | null = null;
let gsapLoad: Promise<GsapModule> | null = null;

/** lib/gsap (gsap + @gsap/react, registered) now: one memoised import(). A failed load is retried next call. */
export function loadGsap(): Promise<GsapModule> {
  gsapLoad ??= import("@/lib/gsap").then(
    (m) => (gsapModule = m),
    (error: unknown) => {
      gsapLoad = null;
      failOpen();
      throw error;
    },
  );
  return gsapLoad;
}

/** The loaded GSAP module, or null (never triggers a load). */
export const gsapNow = (): GsapModule | null => gsapModule;

let loadedIdle: Promise<void> | null = null;

/** Resolves after the window `load` event plus an idle period (max 1.5 s): when deferred motion code may load. */
export function whenLoadedAndIdle(): Promise<void> {
  loadedIdle ??= new Promise<void>((resolve) => {
    const go = () => onIdle(resolve, 1500);
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  });
  return loadedIdle;
}

/** GSAP after `load` + idle: never during hydration, never part of the first-load JS. */
export function loadGsapDeferred(): Promise<GsapModule> {
  return gsapModule ? Promise.resolve(gsapModule) : whenLoadedAndIdle().then(loadGsap);
}

/** SplitText on demand (loads GSAP first if needed). */
export function loadSplitText(): Promise<typeof SplitTextPlugin> {
  return loadGsap().then((m) => m.loadSplitText());
}

/* ------------------------------------------------------------------ */
/* Lenis + ScrollTrigger registry                                      */
/* ------------------------------------------------------------------ */

let lenisInstance: Lenis | null = null;
let scrollTrigger: typeof ScrollTriggerPlugin | null = null;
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

/** Called by lib/gsap's loadScrollTrigger once the plugin is registered. */
export function registerScrollTrigger(st: typeof ScrollTriggerPlugin) {
  scrollTrigger = st;
  wire();
}

/** ScrollTrigger if it has been loaded already, else null (never triggers a load). */
export function getScrollTrigger(): typeof ScrollTriggerPlugin | null {
  return scrollTrigger;
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export type ContextSafe = <T extends Function>(func: T) => T;
type Scope = RefObject<Element | null> | Element | string;
type LazyConfig = { scope?: Scope; dependencies?: DependencyList; revertOnUpdate?: boolean };
type LazySetup = (context: gsap.Context, contextSafe: ContextSafe, gsap: Gsap) => void | (() => void);

const scopeOf = (scope: Scope | undefined) =>
  scope && typeof scope === "object" && "current" in scope ? (scope.current ?? undefined) : scope;

/**
 * useGSAP with GSAP loaded after `load` + idle. The callback runs inside a gsap.context() bound to
 * `scope`; everything it creates (and a returned cleanup) is reverted on unmount and when
 * `dependencies` change (the hooks here always behave like revertOnUpdate: true).
 */
export function useLazyGSAP(callback: LazySetup, { scope, dependencies = [] }: LazyConfig = {}) {
  const cb = useRef(callback);
  cb.current = callback;
  useEffect(() => {
    let alive = true;
    let ctx: gsap.Context | null = null;
    loadGsapDeferred().then(
      ({ gsap }) => {
        if (!alive) return;
        ctx = gsap.context(
          (self: gsap.Context, contextSafe?: gsap.ContextSafeFunc) =>
            cb.current(self, contextSafe as unknown as ContextSafe, gsap),
          scopeOf(scope),
        );
      },
      () => {},
    );
    return () => {
      alive = false;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
}

/**
 * useLazyGSAP, but the setup runs in an idle callback after GSAP has loaded (gsap-performance):
 * each below-the-fold setup is its own short task. The callback may return a cleanup.
 */
export function useIdleGSAP(callback: LazySetup, config: LazyConfig) {
  useLazyGSAP((context, contextSafe, gsap) => {
    const run = contextSafe(() => callback(context, contextSafe, gsap)) as () => void;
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
  /** gsap itself (loaded lazily). */
  gsap: Gsap;
};
export type ScrollFxSetup = (api: ScrollFxApi) => void | (() => void);

/**
 * Scroll-linked effects (scrubs, sticky scenes). The only way to create a ScrollTrigger here.
 * Runs only with motion and without FX_LITE; GSAP and ScrollTrigger load after `load` + idle, so no
 * ScrollTrigger is ever created during hydration. Reverted on unmount, on a motion change and when
 * `dependencies` change. Create ScrollTriggers top to bottom.
 */
export function useScrollFx(
  setup: ScrollFxSetup,
  { scope, dependencies = [] }: { scope: RefObject<Element | null>; dependencies?: DependencyList },
) {
  const motion = useMotion();
  useLazyGSAP(
    (context, contextSafe, gsap) => {
      if (!motion || FX_LITE) return;
      let alive = true;
      let cleanup: void | (() => void);
      const run = contextSafe((ST: typeof ScrollTriggerPlugin) => {
        if (!alive) return;
        cleanup = setup({ ScrollTrigger: ST, contextSafe, context, gsap });
      }) as (ST: typeof ScrollTriggerPlugin) => void;
      const cancel = onIdle(() => {
        if (!alive) return;
        loadGsap()
          .then((m) => m.loadScrollTrigger())
          .then(run, () => {});
      });
      return () => {
        alive = false;
        cancel();
        if (typeof cleanup === "function") cleanup();
      };
    },
    { scope, dependencies: [motion, ...dependencies] },
  );
}

/**
 * Event-driven GSAP for the layout chrome (menu, Contents). Returns `run(fn)`: when GSAP is loaded,
 * `fn(gsap)` runs at once inside a context bound to `scope` (reverted on unmount) and run() returns
 * true; when it is not loaded yet, run() returns false and the caller shows the end state without
 * animation (it never starts a load itself, so mount-time calls stay out of hydration). GSAP is
 * warmed after `load` + idle, so a first tap after that animates.
 */
export function useGsapRunner(scope: RefObject<Element | null>) {
  const ctx = useRef<gsap.Context | null>(null);
  useEffect(() => {
    loadGsapDeferred().catch(() => {});
    return () => {
      ctx.current?.revert();
      ctx.current = null;
    };
  }, []);
  return useCallback(
    (fn: (gsap: Gsap) => void): boolean => {
      const m = gsapNow();
      if (!m) return false;
      ctx.current ??= m.gsap.context(() => {}, scope.current ?? undefined);
      ctx.current.add(() => fn(m.gsap));
      return true;
    },
    [scope],
  );
}
