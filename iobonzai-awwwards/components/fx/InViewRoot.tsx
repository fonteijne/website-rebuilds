"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { deepTarget, motionAllowed, onIdle } from "@/lib/motion";
import { observeOnce } from "@/lib/inview";
import { useMotion } from "@/components/providers/MotionProvider";

const SELECTOR = "[data-inview]:not([data-in])";
const enter = (el: Element) => el.setAttribute("data-in", "");

/**
 * One IntersectionObserver for every one-shot reveal on the page (SPEC §3.7); mounted once in
 * the layout. Sections only add attributes (`data-inview="rise|mask|rule|rule-y|wipe|gather"`,
 * optional `--i` / `--stagger` styles, `data-mask` children): 0 JS per section. The CSS states live
 * in app/styles/inview.css; this component only sets `data-in` on entry.
 *
 * - Synchronously at mount and on every route change: elements in or around the deep-link target
 *   (the URL hash) get data-in at once, so a deep link lands on visible content.
 * - Then in an idle callback: with motion allowed, the rest is observed with observeOnce (batched
 *   per frame; elements already above the viewport count as entered); without motion every
 *   element gets data-in at once (it is visible anyway: the hidden states are motion-only).
 * - Re-runs on pathname and motion changes (motion on → off reveals everything still waiting).
 */
export default function InViewRoot() {
  const pathname = usePathname();
  const motion = useMotion();

  useEffect(() => {
    const t = deepTarget();
    if (t) {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (el === t || t.contains(el) || el.contains(t)) enter(el);
      });
    }
    let stop: () => void = () => {};
    const cancel = onIdle(() => {
      const pending = Array.from(document.querySelectorAll(SELECTOR));
      if (!pending.length) return;
      if (!motionAllowed()) {
        pending.forEach(enter);
        return;
      }
      stop = observeOnce(pending, (hits) => hits.forEach(enter));
    }, 600);
    return () => {
      cancel();
      stop();
    };
  }, [pathname, motion]);

  return null;
}
