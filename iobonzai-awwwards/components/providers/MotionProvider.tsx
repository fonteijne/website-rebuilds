"use client";

/**
 * Site-wide motion state (SPEC §3.5).
 *
 * motion = the OS does not ask for reduced motion AND the site toggle is not off
 * (html[data-motion="off"], set before first paint by the head script in app/layout.tsx from
 * localStorage['io-motion']).
 *
 * One useSyncExternalStore subscription (the reduce media query + a module event for the toggle)
 * in <MotionProvider>; consumers read it through context, so a change re-renders only them.
 * Server and hydration snapshot: motion on (the CSS gates make the first paint right either way).
 *
 * The provider also marks the cover intro as seen for this tab, 1.4 s after the first mount
 * (sessionStorage['io-intro'] + html[data-intro=seen]), so a client-side return to / skips it.
 */
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";
const STORAGE_KEY = "io-motion";

type MotionState = {
  /** OS allows motion and the site toggle is on. */
  motion: boolean;
  /** The OS asks for reduced motion (the site toggle is then shown pressed and disabled). */
  osReduce: boolean;
};

const DEFAULT: MotionState = { motion: true, osReduce: false };
const MotionContext = createContext<MotionState>(DEFAULT);

const listeners = new Set<() => void>();
let cached: MotionState = DEFAULT;

function read(): MotionState {
  const osReduce = window.matchMedia(REDUCE).matches;
  const off = document.documentElement.getAttribute("data-motion") === "off";
  const motion = !osReduce && !off;
  if (motion !== cached.motion || osReduce !== cached.osReduce) cached = { motion, osReduce };
  return cached;
}

function subscribe(listener: () => void) {
  const mq = window.matchMedia(REDUCE);
  listeners.add(listener);
  mq.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", listener);
  };
}

const serverSnapshot = () => DEFAULT;

/**
 * Set the site's own motion preference (the "Reduce motion" toggle): `on = false` writes
 * localStorage['io-motion'] = "off" and html[data-motion="off"]; `on = true` removes both.
 * CSS reacts at once; every useMotion() consumer re-renders (Lenis, useScrollFx, ...).
 */
export function setMotionPref(on: boolean) {
  const root = document.documentElement;
  if (on) root.removeAttribute("data-motion");
  else root.setAttribute("data-motion", "off");
  try {
    if (on) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, "off");
  } catch {
    /* storage blocked: the choice holds for this page view */
  }
  listeners.forEach((l) => l());
}

/** True when motion is allowed (OS + site toggle). `true` on the server and during hydration. */
export function useMotion(): boolean {
  return useContext(MotionContext).motion;
}

/** Full state: { motion, osReduce }. For the MotionToggle. */
export function useMotionState(): MotionState {
  return useContext(MotionContext);
}

export default function MotionProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, read, serverSnapshot);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem("io-intro", "1");
      } catch {
        /* storage blocked */
      }
      document.documentElement.setAttribute("data-intro", "seen");
    }, 1400);
    return () => window.clearTimeout(id);
  }, []);

  return <MotionContext.Provider value={state}>{children}</MotionContext.Provider>;
}
