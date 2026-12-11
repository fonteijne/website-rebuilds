"use client";

/**
 * Registration-mark cursor (SPEC §3.10, P2). gsap-skills: gsap-react (useGSAP, contextSafe),
 * gsap-performance (quickTo, no React state per move).
 *
 * - The native cursor always stays visible (never cursor: none). This only adds a 28 px
 *   registration mark that follows the pointer inside [data-cursor] zones (use-case rows, figure
 *   plates, the ring CTA), in the zone's var(--focus) colour.
 * - Only with a fine hover pointer and motion allowed (OS + site toggle); otherwise nothing runs.
 *   The element is a tiny aria-hidden, pointer-events: none node (z-cursor); it does nothing until
 *   the first pointermove.
 * - Detection: delegated pointerover/pointerout on document (no per-element listeners, no
 *   elementFromPoint). Hidden over inputs/textareas/selects, while the menu or Contents panel is
 *   open (html[data-menu-open] / html[data-contents-open]) and when the pointer leaves the window.
 * - Motion: gsap.quickTo x/y (0.25 s expo.out); scale 0 → 1 on entering a zone and back on leaving.
 */
import { useRef } from "react";
import { useLazyGSAP, MQ } from "@/lib/motion";
import { useMotion } from "@/components/providers/MotionProvider";

const BLOCK = "input, textarea, select";

export default function RegistrationCursor() {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useLazyGSAP(
    (_ctx, contextSafe, gsap) => {
      const el = ref.current;
      if (!el || !motion || !contextSafe) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.fine, () => {
        const root = document.documentElement;
        const xTo = gsap.quickTo(el, "x", { duration: 0.25, ease: "expo.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.25, ease: "expo.out" });
        gsap.set(el, { scale: 0, xPercent: -50, yPercent: -50 });
        let zone: Element | null = null;
        let shown = false;
        let placed = false;

        const show = (on: boolean) => {
          if (on === shown) return;
          shown = on;
          gsap.to(el, { scale: on ? 1 : 0, duration: 0.3, ease: "expo.out", overwrite: "auto" });
        };
        const blocked = (t: Element | null) =>
          root.hasAttribute("data-menu-open") || root.hasAttribute("data-contents-open") || !!t?.closest(BLOCK);

        const onMove = contextSafe((e: PointerEvent) => {
          if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          if (!placed) {
            placed = true;
            gsap.set(el, { x: e.clientX, y: e.clientY });
          }
          xTo(e.clientX);
          yTo(e.clientY);
        }) as (e: PointerEvent) => void;
        const onOver = contextSafe((e: PointerEvent) => {
          const t = e.target instanceof Element ? e.target : null;
          const next = t?.closest("[data-cursor]") ?? null;
          if (next !== zone) {
            zone = next;
            // One style read per zone change (not per move): the zone's focus colour.
            if (zone) el.style.color = getComputedStyle(zone).getPropertyValue("--focus").trim() || "";
          }
          show(!!zone && !blocked(t));
        }) as (e: PointerEvent) => void;
        const onLeave = contextSafe((e: PointerEvent) => {
          if (!e.relatedTarget) {
            zone = null;
            show(false);
          }
        }) as (e: PointerEvent) => void;

        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerover", onOver, { passive: true });
        document.addEventListener("pointerout", onLeave, { passive: true });
        return () => {
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerover", onOver);
          document.removeEventListener("pointerout", onLeave);
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [motion], revertOnUpdate: true },
  );

  return (
    <div ref={ref} aria-hidden="true" className="reg-cursor">
      <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1" focusable="false">
        <circle cx="14" cy="14" r="9" />
        <path d="M14 0v28M0 14h28" />
      </svg>
    </div>
  );
}
