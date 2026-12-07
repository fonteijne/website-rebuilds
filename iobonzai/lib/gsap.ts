"use client";

/**
 * Eén plek waar GSAP-plugins worden geregistreerd; importeer gsap, ScrollTrigger,
 * SplitText en useGSAP altijd vanaf hier (gsap-skills: gsap-react, gsap-scrolltrigger,
 * gsap-plugins). Voeg alleen plugins toe die echt gebruikt worden.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin);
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

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, useGSAP };
