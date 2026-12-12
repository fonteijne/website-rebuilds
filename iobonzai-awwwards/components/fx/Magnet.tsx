"use client";

/**
 * Adapted from React Bits — Magnet (https://reactbits.dev), via site 1. Changes: gsap.quickTo
 * instead of React state per pointermove (gsap-skills: gsap-performance, gsap-react); only on a
 * fine hover pointer with motion allowed (OS + site toggle), and with `desktopOnly` only at ≥1024
 * — elsewhere a plain wrapper (no listener, no tween). The wrapper's rect is cached (measured on
 * pointerenter of the padded zone, on scroll and on resize) instead of read on every move, so a move
 * costs no layout. The pull is capped at MAX_TRAVEL px (SPEC §2.6 block travel ≤ 24 px), whatever
 * the element's size, strength or padding.
 */
import { useRef, type ReactNode } from "react";
import { useLazyGSAP, MQ } from "@/lib/motion";
import { useMotion } from "@/components/providers/MotionProvider";

/** SPEC §2.6 amplitude cap: block travel ≤ 24 px (length of the x/y offset). */
const MAX_TRAVEL = 24;

type Props = {
  children: ReactNode;
  /** Extra reach around the element in px where the pull starts. */
  padding?: number;
  /** Divider of the pointer offset: higher = weaker pull (≥ 3 keeps the target inside the hit area). */
  strength?: number;
  /** Only at ≥1024 (MQ.desktop): below that the wrapper stays plain, so a resize reverts the pull. */
  desktopOnly?: boolean;
  className?: string;
};

export default function Magnet({ children, padding = 80, strength = 3, desktopOnly = false, className = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useLazyGSAP(
    (_ctx, _contextSafe, gsap) => {
      if (!motion) return;
      const mm = gsap.matchMedia();
      mm.add(desktopOnly ? `${MQ.fine} and ${MQ.desktop}` : MQ.fine, () => {
        const el = wrap.current;
        if (!el || !inner.current) return;
        const xTo = gsap.quickTo(inner.current, "x", { duration: 0.5, ease: "power3" });
        const yTo = gsap.quickTo(inner.current, "y", { duration: 0.5, ease: "power3" });
        let rect: DOMRect | null = null;
        let active = false;
        const measure = () => {
          rect = el.getBoundingClientRect();
        };
        const invalidate = () => {
          rect = null;
        };
        const onMove = (e: PointerEvent) => {
          if (!rect) measure();
          const r = rect!;
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const inside =
            Math.abs(cx - e.clientX) < r.width / 2 + padding && Math.abs(cy - e.clientY) < r.height / 2 + padding;
          if (!inside && !active) return; // far away and already at rest: no writes
          active = inside;
          let dx = inside ? (e.clientX - cx) / strength : 0;
          let dy = inside ? (e.clientY - cy) / strength : 0;
          const d = Math.hypot(dx, dy);
          if (d > MAX_TRAVEL) {
            dx *= MAX_TRAVEL / d;
            dy *= MAX_TRAVEL / d;
          }
          xTo(dx);
          yTo(dy);
        };
        el.addEventListener("pointerenter", measure);
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("scroll", invalidate, { passive: true });
        window.addEventListener("resize", invalidate);
        return () => {
          el.removeEventListener("pointerenter", measure);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("scroll", invalidate);
          window.removeEventListener("resize", invalidate);
        };
      });
      return () => mm.revert();
    },
    { scope: wrap, dependencies: [padding, strength, desktopOnly, motion], revertOnUpdate: true },
  );

  return (
    <div ref={wrap} className={`relative inline-block ${className}`}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
