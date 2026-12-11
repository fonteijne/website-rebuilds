"use client";

import { useEffect, useState, type ComponentType } from "react";
import { MQ, motionAllowed } from "@/lib/motion";

/**
 * Loads the registration cursor (SPEC §3.10, P2) on demand: a dynamic import on the first
 * pointermove from a mouse, on a fine hover pointer with motion allowed (OS + site toggle). Until
 * then nothing of the cursor is in the page's JS; touch devices and reduced motion never load it.
 * Once mounted, RegistrationCursor follows motion changes itself.
 */
export default function CursorLoader() {
  const [Cursor, setCursor] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (Cursor) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !window.matchMedia(MQ.fine).matches || !motionAllowed()) return;
      window.removeEventListener("pointermove", onMove);
      import("@/components/fx/RegistrationCursor").then(
        (m) => setCursor(() => m.default),
        () => {},
      );
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [Cursor]);

  return Cursor ? <Cursor /> : null;
}
