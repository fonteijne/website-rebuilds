"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ComponentProps, type MouseEvent } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { motionAllowed, prefersReducedMotion } from "@/lib/motion";
import { usePicks } from "@/lib/demo-picks";
import { isOpenPage } from "@/components/ui/HomeLink";

/** Contract with app/demo/page.tsx: the form card (static view-transition-name "demo-card") and its focusable (tabIndex -1) heading. */
const CARD_ID = "demo-card";
const TITLE_ID = "demo-form-title";
/** The shared View Transition name of the CTA → /demo form-card morph (SPEC §3.8). */
export const MORPH_NAME = "demo-card";

export type DemoCtaLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /**
   * Morph this CTA into the /demo form card on navigation (View Transition name "demo-card", set
   * only for the click). ONLY for CTAs inside <main> that unmount on navigation (hero, after How
   * it works, demo band, after Security). Never on masthead, menu or footer CTAs: they persist
   * into /demo, and a duplicate name makes the browser skip the transition.
   */
  morph?: boolean;
};

/**
 * The demo CTA link (site 1 + SPEC §3.8 / §3.14).
 * - Elsewhere a next/link to `href` (/demo) with the "nav-forward" View Transition type and the
 *   default viewport prefetch (the conversion path).
 * - On /demo itself it scrolls to the form card and focuses the card heading (no prefetch).
 * - Demo picks: when the visitor picked use cases and `href` is exactly "/demo", the href becomes
 *   "/demo?interest=a,b" (client only; per-product ?interest= links are untouched).
 * - `morph`: see the prop. Set on an unmodified click when motion is allowed and the browser has
 *   document.startViewTransition; cleared on unmount, on pagehide and after 1.5 s.
 */
export default function DemoCtaLink({ href, onClick, morph = false, ...rest }: DemoCtaLinkProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const picks = usePicks();
  const selfLink = isOpenPage(pathname, href);
  const ref = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);

  const clearMorph = () => {
    window.clearTimeout(timer.current);
    const el = ref.current;
    if (el && el.style.viewTransitionName) {
      el.style.viewTransitionName = "";
      if (!el.style.length) el.removeAttribute("style");
    }
  };

  // Clear the name when this CTA unmounts (the old page leaves after the snapshot) and on pagehide.
  useLayoutEffect(() => {
    if (!morph) return;
    return clearMorph;
    // clearMorph only touches refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morph]);
  useEffect(() => {
    if (!morph) return;
    window.addEventListener("pagehide", clearMorph);
    return () => window.removeEventListener("pagehide", clearMorph);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [morph]);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const modified = e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (!selfLink) {
      if (morph && !modified && motionAllowed() && "startViewTransition" in document && ref.current) {
        ref.current.style.viewTransitionName = MORPH_NAME;
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(clearMorph, 1500);
      }
      return;
    }
    // Modified clicks keep their native behaviour (open /demo#demo-card in a new tab).
    if (modified) return;
    e.preventDefault();
    // Next frame: a click in the open mobile menu first closes it (Lenis started again, page no
    // longer aria-hidden), otherwise the scroll is ignored.
    requestAnimationFrame(() => {
      const card = document.getElementById(CARD_ID);
      if (!card) return;
      if (lenis) lenis.scrollTo(card);
      else card.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      document.getElementById(TITLE_ID)?.focus({ preventScroll: true });
    });
  };

  const target = selfLink ? `#${CARD_ID}` : href === "/demo" && picks.length ? `/demo?interest=${picks.join(",")}` : href;

  return (
    <Link
      {...rest}
      ref={ref}
      href={target}
      prefetch={selfLink ? false : rest.prefetch}
      transitionTypes={selfLink ? undefined : ["nav-forward"]}
      onClick={handleClick}
    />
  );
}
