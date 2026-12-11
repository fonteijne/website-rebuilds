"use client";

/**
 * The one place for GSAP in this site (SPEC §3.6). gsap-skills used: gsap-react, gsap-scrolltrigger
 * (lazy plugin, refresh rules), gsap-performance (no ScrollTrigger during hydration).
 *
 * Static imports: only `gsap` and `@gsap/react`, and this module itself is only ever loaded with
 * import() through lib/motion.ts (loadGsap / loadGsapDeferred), after `load` + idle or on the first
 * interaction that needs it. No component imports this file statically, so gsap is not part of any
 * route's first-load JS. ScrollTrigger and SplitText are loaded on demand from here (their own
 * chunks, memoised, registered once). No file may statically import gsap/ScrollTrigger,
 * gsap/SplitText or lenis; `import type` is fine.
 */
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { ScrollTrigger as ScrollTriggerPlugin } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextPlugin } from "gsap/SplitText";
import { failOpen, registerScrollTrigger } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 0.9 });
}

let scrollTriggerLoad: Promise<typeof ScrollTriggerPlugin> | null = null;

/**
 * ScrollTrigger on demand: one memoised import(), registered once, with ignoreMobileResize (no full
 * refresh on every address-bar show/hide). lib/motion wires Lenis → ScrollTrigger.update. A failed
 * load fails open (lib/motion failOpen: html.js is dropped, so the problem scene falls back to its
 * static panels) and is forgotten, so a later call retries.
 */
export function loadScrollTrigger(): Promise<typeof ScrollTriggerPlugin> {
  scrollTriggerLoad ??= import("gsap/ScrollTrigger").then(
    ({ ScrollTrigger }) => {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      registerScrollTrigger(ScrollTrigger);
      return ScrollTrigger;
    },
    (error: unknown) => {
      scrollTriggerLoad = null;
      failOpen();
      throw error;
    },
  );
  return scrollTriggerLoad;
}

let splitText: Promise<typeof SplitTextPlugin> | null = null;

/**
 * SplitText on demand (SplitHeading, ScrollWords): one memoised import(), registered once. A failed
 * load fails open (failOpen) and is forgotten, so a later call retries.
 */
export function loadSplitText(): Promise<typeof SplitTextPlugin> {
  splitText ??= import("gsap/SplitText").then(
    ({ SplitText }) => {
      gsap.registerPlugin(SplitText);
      return SplitText;
    },
    (error: unknown) => {
      splitText = null;
      failOpen();
      throw error;
    },
  );
  return splitText;
}

export { gsap, useGSAP };
