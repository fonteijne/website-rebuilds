/**
 * Kill switch (SPEC §3.13). Set NEXT_PUBLIC_FX=lite in Vercel to turn off every scroll-linked
 * effect: the layout puts data-fx-lite on <html>, the `fxl:` CSS variant stops matching and
 * useScrollFx (lib/motion.ts) never runs its setup. Sticky scenes then render their static layouts.
 * The cover intro, one-shot reveals and hovers stay. Inlined at build time (NEXT_PUBLIC_).
 */
export const FX_LITE = process.env.NEXT_PUBLIC_FX === "lite";
