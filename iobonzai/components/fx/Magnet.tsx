"use client";

/**
 * Adapted from React Bits — Magnet (https://reactbits.dev), via amaezin-design/src/components/reactbits/Magnet.tsx.
 * Changes: gsap.quickTo instead of React state per mousemove (gsap-performance skill);
 * only active on a fine hover pointer without reduced motion — on touch it's a plain wrapper.
 */
import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

type Props = { children: ReactNode; padding?: number; strength?: number; className?: string };

export default function Magnet({ children, padding = 80, strength = 3, className = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
        const xTo = gsap.quickTo(inner.current, "x", { duration: 0.5, ease: "power3" });
        const yTo = gsap.quickTo(inner.current, "y", { duration: 0.5, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = wrap.current!.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          const inside =
            Math.abs(cx - e.clientX) < r.width / 2 + padding && Math.abs(cy - e.clientY) < r.height / 2 + padding;
          xTo(inside ? (e.clientX - cx) / strength : 0);
          yTo(inside ? (e.clientY - cy) / strength : 0);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
      return () => mm.revert();
    },
    { scope: wrap, dependencies: [padding, strength] },
  );

  return (
    <div ref={wrap} className={`relative inline-block ${className}`}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
