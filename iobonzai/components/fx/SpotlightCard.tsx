"use client";

/**
 * Adapted from React Bits — SpotlightCard (https://reactbits.dev). Changes:
 * - GSAP instead of React state: the pointer position is eased with gsap.quickTo and written as
 *   CSS custom properties (--mx, --my) with gsap.quickSetter; no re-renders on pointermove
 *   (gsap-skills: gsap-react, gsap-performance).
 * - The custom properties live on the spotlight layer itself (not on the card), so a move only
 *   restyles that one leaf element, and they drive a translate3d instead of a radial-gradient
 *   position: the glow is a composited layer that moves without repainting the card.
 * - Spotlight + a brighter gradient hairline fade in on pointerenter and out on pointerleave via
 *   one paused timeline (opacity only, nothing piles up per hover). will-change only while lit.
 * - Only active for a fine hover pointer without reduced motion (gsap.matchMedia); on touch and
 *   with prefers-reduced-motion it is a plain `.card`.
 * - Polymorphic (`as`) and passes data-* attributes through, so it can be a Reveal item.
 */
import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Inner colour of the spotlight (any CSS colour; keep it low-alpha). */
  spotlightColor?: string;
  /** Spotlight diameter in px. */
  size?: number;
  id?: string;
  "aria-labelledby"?: string;
  /** Extra data attributes (e.g. data-reveal-item for Reveal). */
  [key: `data-${string}`]: string | boolean | undefined;
};

/**
 * Hover hairline: a gradient ring cut out with a content-box mask. It sits just inside the card's
 * own 1px border (overflow-hidden clips at the padding box), so together they read as a brighter edge.
 */
const RING: CSSProperties = {
  padding: 1,
  background: "linear-gradient(135deg, rgb(174 206 248 / 0.55), rgb(220 200 194 / 0.1) 45%, rgb(143 224 255 / 0.35))",
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};

export default function SpotlightCard({
  as: Tag = "div",
  children,
  className = "",
  spotlightColor = "rgb(174 206 248 / 0.14)",
  size = 560,
  ...rest
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const card = ref.current;
      const spot = spotRef.current;
      const ring = ringRef.current;
      if (!card || !spot || !ring) return;

      const mm = gsap.matchMedia();
      mm.add(`${MQ.fine} and ${MQ.motion}`, () => {
        // quickSetter writes the custom properties; quickTo eases a proxy towards the pointer.
        const setX = gsap.quickSetter(spot, "--mx", "px") as (v: number) => void;
        const setY = gsap.quickSetter(spot, "--my", "px") as (v: number) => void;
        const pos = { x: 0, y: 0 };
        const xTo = gsap.quickTo(pos, "x", { duration: 0.55, ease: "power3", onUpdate: () => setX(pos.x) });
        const yTo = gsap.quickTo(pos, "y", { duration: 0.55, ease: "power3", onUpdate: () => setY(pos.y) });

        // Created once (inside the matchMedia context, so it is reverted with it); played/reversed on hover.
        const glow = gsap
          .timeline({
            paused: true,
            onStart: () => {
              spot.style.willChange = "transform, opacity";
            },
            onReverseComplete: () => {
              spot.style.willChange = "";
            },
          })
          .to([spot, ring], { opacity: 1, duration: 0.5, ease: "power2.out" });

        const isMouse = (e: PointerEvent) => e.pointerType === "mouse" || e.pointerType === "pen";
        const local = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          return [e.clientX - r.left, e.clientY - r.top] as const;
        };

        const onEnter = (e: PointerEvent) => {
          if (!isMouse(e)) return;
          const [x, y] = local(e);
          // Jump to the entry point (start = end), so the glow doesn't slide in from a corner.
          xTo(x, x);
          yTo(y, y);
          glow.timeScale(1).play();
        };
        const onMove = (e: PointerEvent) => {
          if (!isMouse(e)) return;
          const [x, y] = local(e);
          xTo(x);
          yTo(y);
        };
        const onLeave = () => {
          glow.timeScale(0.7).reverse();
        };

        card.addEventListener("pointerenter", onEnter);
        card.addEventListener("pointermove", onMove, { passive: true });
        card.addEventListener("pointerleave", onLeave);
        return () => {
          card.removeEventListener("pointerenter", onEnter);
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
          spot.style.willChange = "";
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={`card relative isolate overflow-hidden ${className}`} {...rest}>
      {/* Spotlight: negative z-index inside the isolated card = above its background, below its content.
          The 1px ring sits on top (it never covers content, only the edge). */}
      <span
        ref={spotRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 -z-10 rounded-full opacity-0"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(closest-side, ${spotlightColor}, rgb(0 0 210 / 0.08) 55%, transparent)`,
          transform: "translate3d(calc(var(--mx, 0px) - 50%), calc(var(--my, 0px) - 50%), 0)",
        }}
      />
      <span
        ref={ringRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 rounded-[calc(var(--radius-card)-1px)] opacity-0"
        style={RING}
      />
      {children}
    </Tag>
  );
}
