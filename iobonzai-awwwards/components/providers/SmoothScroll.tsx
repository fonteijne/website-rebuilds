"use client";

import type Lenis from "lenis";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { getScrollTrigger, loadGsap, onIdle, setLenis, type Gsap } from "@/lib/motion";
import { useMotion } from "@/components/providers/MotionProvider";

const LenisContext = createContext<Lenis | null>(null);

/**
 * The Lenis instance, or null: before it has loaded (it loads after window.load + idle), with
 * reduced motion or the site toggle off, and on the server. Every caller must handle null
 * (fall back to native scrolling). Use it for stop()/start() in menus and scrollTo().
 */
export const useLenis = () => useContext(LenisContext);

/** The element the URL hash points to (null without a hash or a match). */
function hashTarget(): HTMLElement | null {
  const hash = window.location.hash.slice(1);
  if (!hash) return null;
  try {
    return document.getElementById(decodeURIComponent(hash));
  } catch {
    return document.getElementById(hash); // malformed escape
  }
}

/**
 * A same-page fragment navigation from script, as a click on a plain "#section" link does it: the
 * browser sets :target and moves the focus starting point to the section; Lenis smooth-scrolls
 * when it runs, and Next's router state is copied onto the new history entry. For links whose
 * navigation is deferred (the mobile menu).
 */
export function followFragment(url: URL, lenis: Lenis | null) {
  let id = url.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    // malformed escape: use it as is
  }
  const el = id ? document.getElementById(id) : null;
  // First, like Lenis' own anchor handler: it measures the target at the current scroll position.
  if (el) lenis?.scrollTo(el);
  const state = window.history.state;
  window.location.href = url.href;
  if (!window.history.state && state?.__NA) window.history.replaceState(state, "", url.href);
}

/**
 * After a client-side route change, move focus to the new content: the hash target, else
 * <main id="main">. A target that is not focusable gets tabindex="-1" only until it loses focus or
 * the next pointerdown, and no focus ring for this programmatic focus (data-route-focus + inline
 * outline: none, removed in the same cleanup). Controls inside keep their :focus-visible ring.
 */
export function focusNewContent(target: HTMLElement | null) {
  const el = target ?? document.getElementById("main");
  if (!el) return;
  if (el.tabIndex < 0) {
    const tempTabindex = !el.hasAttribute("tabindex");
    if (tempTabindex) el.setAttribute("tabindex", "-1");
    el.setAttribute("data-route-focus", "");
    el.style.setProperty("outline", "none");
    const cleanup = () => {
      el.removeEventListener("blur", cleanup);
      document.removeEventListener("pointerdown", cleanup, true);
      if (tempTabindex) el.removeAttribute("tabindex");
      el.removeAttribute("data-route-focus");
      el.style.removeProperty("outline");
      if (!el.style.length) el.removeAttribute("style");
    };
    el.addEventListener("blur", cleanup);
    document.addEventListener("pointerdown", cleanup, true);
  }
  el.focus({ preventScroll: true });
}

/**
 * Lenis driven by gsap.ticker: one frame loop for smooth scroll and ScrollTrigger
 * (CLAUDE.md, darkroomengineering/lenis; gsap-skills: gsap-performance).
 *
 * Site 1's SmoothScroll with these changes (SPEC §3.6):
 * 1. Lenis and GSAP are loaded lazily (import() after window.load, then onIdle 1.5 s) and only while
 *    useMotion() is true; turning motion off destroys it, turning it on creates it again.
 *    lib/motion's registry (setLenis) wires lenis → ScrollTrigger.update once both exist.
 * 2. useLenis() returns null until it has loaded.
 * 3. The route-change scroll reset runs in a layout effect, before the View Transition snapshot.
 * Kept: fonts.ready → refresh (only if ScrollTrigger is loaded), the debounced ResizeObserver
 * refresh, the fragment router-state fix, followFragment, data-fx on mount. Touch stays native.
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const motion = useMotion();
  const [lenis, setLenisState] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Tells the failsafe in app/layout.tsx that the app hydrated (keep the .js reveal styles).
    document.documentElement.setAttribute("data-fx", "");
  }, []);

  useEffect(() => {
    if (!motion) return;
    let alive = true;
    let instance: Lenis | null = null;
    let ticker: Gsap["ticker"] | null = null;
    let cancelIdle: (() => void) | null = null;
    const tick = (time: number) => instance?.raf(time * 1000);

    const create = () => {
      cancelIdle = onIdle(() => {
        cancelIdle = null;
        // GSAP (its ticker drives Lenis) comes with Lenis, after load: not part of the first-load JS.
        Promise.all([import("lenis"), loadGsap()]).then(
          ([{ default: LenisClass }, { gsap }]) => {
            if (!alive) return;
            instance = new LenisClass({
              autoRaf: false, // driven by gsap.ticker below
              lerp: 0.12,
              wheelMultiplier: 0.9,
              syncTouch: false,
              // Anchor links: Lenis already subtracts html's scroll-padding-top and the target's own
              // scroll-margin-top, so no extra offset here.
              anchors: true,
              stopInertiaOnNavigate: true,
            });
            ticker = gsap.ticker;
            ticker.add(tick);
            ticker.lagSmoothing(0);
            lenisRef.current = instance;
            setLenis(instance);
            setLenisState(instance);
          },
          () => {},
        );
      }, 1500);
    };

    if (document.readyState === "complete") create();
    else window.addEventListener("load", create, { once: true });

    return () => {
      alive = false;
      window.removeEventListener("load", create);
      cancelIdle?.();
      if (instance) {
        ticker?.remove(tick);
        ticker?.lagSmoothing(500, 33);
        instance.destroy();
      }
      lenisRef.current = null;
      setLenis(null);
      setLenisState(null);
    };
  }, [motion]);

  // Fonts can shift the layout after the first paint: one refresh once they are in. Then: when the
  // page height changes (FAQ, tabs, lazy images, form errors) one debounced refresh in an idle
  // period. Both only when ScrollTrigger has been loaded by some useScrollFx (never loads it).
  useEffect(() => {
    document.fonts?.ready.then(() => getScrollTrigger()?.refresh());
    let last = document.body.scrollHeight;
    let timer = 0;
    let cancelIdle: (() => void) | null = null;
    const ro = new ResizeObserver(() => {
      const h = document.body.scrollHeight;
      if (Math.abs(h - last) < 2) return;
      last = h;
      window.clearTimeout(timer);
      cancelIdle?.();
      timer = window.setTimeout(() => {
        cancelIdle = onIdle(() => {
          cancelIdle = null;
          getScrollTrigger()?.refresh();
        }, 1000);
      }, 300);
    });
    ro.observe(document.body);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      cancelIdle?.();
    };
  }, []);

  // Plain fragment links (the skip link, HomeLink's "#section" links on /) navigate natively, so
  // the browser moves the focus starting point and sets :target. But that new history entry has
  // no Next router state, and Next ignores a popstate without it: copy the current entry's router
  // state onto the new one. (Deferred navigations use followFragment, which does the same.)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      const here = window.location;
      if (!url.hash || url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) return;
      const state = window.history.state;
      if (!state?.__NA) return;
      window.setTimeout(() => {
        if (!window.history.state && window.location.href === url.href) window.history.replaceState(state, "", url.href);
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Route change, part 1 (layout effect: inside the commit, before the View Transition captures the
  // new page): without a hash, sync Lenis to the top Next has scrolled to. Not on mount.
  const pathname = usePathname();
  const layoutPath = useRef(pathname);
  useLayoutEffect(() => {
    if (layoutPath.current === pathname) return;
    layoutPath.current = pathname;
    if (!window.location.hash) lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  // Route change, part 2 (after paint): focus the new content, then one refresh.
  const effectPath = useRef(pathname);
  useEffect(() => {
    if (effectPath.current === pathname) return;
    effectPath.current = pathname;
    const hash = window.location.hash;
    focusNewContent(hashTarget());
    const id = requestAnimationFrame(() => {
      getScrollTrigger()?.refresh();
      const l = lenisRef.current;
      if (!hash || !l) return;
      const el = hashTarget();
      if (el) {
        l.resize();
        l.scrollTo(el, { immediate: true, force: true });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
