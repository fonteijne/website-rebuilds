"use client";

import { useId, useState } from "react";
import { setMotionPref, useMotionState } from "@/components/providers/MotionProvider";
import { ui } from "@/lib/content";

/** Run `fn` after the next paint (rAF, then a task): the click's own frame paints first. */
const afterPaint = (fn: () => void) => requestAnimationFrame(() => window.setTimeout(fn, 0));

/**
 * The site's "Reduce motion" switch (SPEC §3.5), in the footer and the mobile menu.
 * <button aria-pressed> where pressed = motion reduced. When the OS already asks for reduced
 * motion it shows pressed with aria-disabled="true" and a visible note (ui.motion.osNote).
 * Toggling writes localStorage['io-motion'] + html[data-motion] right after the click's frame has
 * painted (see below); CSS then reacts, Lenis and useScrollFx rebuild through useMotion().
 * Server/hydration render: not pressed (motion on).
 */
export default function MotionToggle({ className = "" }: { className?: string }) {
  const { motion, osReduce } = useMotionState();
  const noteId = useId();
  // INP (SPEC §6, ≤ 150 ms at 4×): the global switch (html[data-motion] invalidates the style of
  // the whole document; every useMotion() consumer re-renders and reverts) costs ~200 ms at 4×. So
  // the click only flips this button (optimistic pressed state: aria-pressed and the knob update in
  // the click's own frame), and the global change runs after that frame has painted.
  const [pending, setPending] = useState<boolean | null>(null);
  const pressed = pending ?? !motion;
  return (
    <div className={`motion-toggle ${className}`}>
      <button
        type="button"
        aria-pressed={pressed}
        aria-disabled={osReduce || undefined}
        aria-describedby={osReduce ? noteId : undefined}
        onClick={() => {
          if (osReduce) return;
          const next = !pressed;
          setPending(next);
          afterPaint(() => {
            setMotionPref(!next);
            setPending(null);
          });
        }}
        className="motion-toggle-btn"
      >
        <span>{ui.motion.label}</span>
        <span aria-hidden="true" className="motion-switch" data-on={pressed || undefined}>
          <span className="motion-switch-knob" />
        </span>
      </button>
      {osReduce ? (
        <p id={noteId} className="mt-1 text-[0.8125rem] leading-snug text-(--fg-2)">
          {ui.motion.osNote}
        </p>
      ) : null}
    </div>
  );
}
