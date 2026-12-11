"use client";

/**
 * Decode (SPEC §3.12, P2): a short mono label scrambles once when it enters the viewport and
 * settles on its text in ~0.6 s. A ~0.6 KB gsap.ticker helper instead of ScrambleText.
 * gsap-skills: gsap-react (useGSAP + scope), gsap-performance (one ticker callback, text writes
 * only when the frame's string changes, IntersectionObserver trigger).
 *
 * - The real text sits in an sr-only span; the scrambled copy is aria-hidden and laid over an
 *   invisible copy of the final text, which reserves the width (no layout shift; mono glyphs).
 * - No motion (OS or site toggle) or a deep link: the final text, nothing runs.
 * Used only on the 08 chapter label. Keep `text` short and single-line.
 */
import { useRef } from "react";
import { useLazyGSAP, isDeepTarget } from "@/lib/motion";
import { observeOnce } from "@/lib/inview";
import { useMotion } from "@/components/providers/MotionProvider";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/&+";

type Props = {
  text: string;
  className?: string;
  /** Seconds. */
  duration?: number;
};

export default function Decode({ text, className = "", duration = 0.6 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const motion = useMotion();

  useLazyGSAP(
    (_ctx, _contextSafe, gsap) => {
      const el = ref.current;
      if (!el || !motion || isDeepTarget(el)) return;
      let tick: (() => void) | null = null;
      const stop = observeOnce([el], () => {
        const start = gsap.ticker.time;
        let last = "";
        tick = () => {
          const p = Math.min(1, (gsap.ticker.time - start) / duration);
          let out = "";
          for (let i = 0; i < text.length; i++) {
            const c = text[i];
            out += c === " " || p >= (i + 1) / text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }
          if (out !== last) {
            last = out;
            el.textContent = out;
          }
          if (p >= 1 && tick) {
            gsap.ticker.remove(tick);
            tick = null;
          }
        };
        gsap.ticker.add(tick);
      }, "0px 0px -15% 0px");
      return () => {
        stop();
        if (tick) gsap.ticker.remove(tick);
        el.textContent = text;
      };
    },
    { scope: ref, dependencies: [motion, text, duration], revertOnUpdate: true },
  );

  return (
    <span className={`relative inline-block whitespace-nowrap ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span ref={ref} aria-hidden="true" className="absolute inset-0">
        {text}
      </span>
    </span>
  );
}
