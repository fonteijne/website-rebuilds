"use client";

import { useId } from "react";
import { setMotionPref, useMotionState } from "@/components/providers/MotionProvider";
import { ui } from "@/lib/content";

/**
 * The site's "Reduce motion" switch (SPEC §3.5), in the footer and the mobile menu.
 * <button aria-pressed> where pressed = motion reduced. When the OS already asks for reduced
 * motion it shows pressed with aria-disabled="true" and a visible note (ui.motion.osNote).
 * Toggling writes localStorage['io-motion'] + html[data-motion]; CSS reacts at once, Lenis and
 * useScrollFx rebuild through useMotion(). Server/hydration render: not pressed (motion on).
 */
export default function MotionToggle({ className = "" }: { className?: string }) {
  const { motion, osReduce } = useMotionState();
  const noteId = useId();
  const pressed = !motion;
  return (
    <div className={`motion-toggle ${className}`}>
      <button
        type="button"
        aria-pressed={pressed}
        aria-disabled={osReduce || undefined}
        aria-describedby={osReduce ? noteId : undefined}
        onClick={() => {
          if (osReduce) return;
          setMotionPref(!motion);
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
