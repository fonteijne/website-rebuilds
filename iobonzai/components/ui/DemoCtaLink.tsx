"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { prefersReducedMotion } from "@/lib/gsap";
import { isOpenPage } from "@/components/ui/HomeLink";

/** Contract with app/demo/page.tsx: the form card and its focusable (tabIndex -1) heading. */
const CARD_ID = "demo-card";
const TITLE_ID = "demo-form-title";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * Demo CTA link (header, mobile menu, footer). Elsewhere it is a plain next/link to `href` (/demo).
 * On the demo page itself a link to /demo did nothing, so there it scrolls to the form card and
 * moves focus to the card heading (not to an input: no mobile keyboard popping up).
 */
export default function DemoCtaLink({ href, onClick, ...rest }: Props) {
  const pathname = usePathname();
  const lenis = useLenis();
  const selfLink = isOpenPage(pathname, href);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (!selfLink || e.defaultPrevented) return;
    // Modified clicks keep their native behaviour (open /demo#demo-card in a new tab).
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    // Next frame: a click in the open mobile menu first closes it (Lenis started again, page no
    // longer aria-hidden), otherwise the scroll is ignored.
    requestAnimationFrame(() => {
      const card = document.getElementById(CARD_ID);
      if (!card) return;
      // Both read html's scroll-padding-top, so the card lands below the fixed header.
      if (lenis) lenis.scrollTo(card);
      else card.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      document.getElementById(TITLE_ID)?.focus({ preventScroll: true });
    });
  };

  // On /demo no prefetch: the link points at the page that is already open (~4 KB of RSC). Same
  // rule as HomeLink/PageLink. Elsewhere /demo keeps its viewport prefetch (the conversion path).
  return (
    <Link
      {...rest}
      href={selfLink ? `#${CARD_ID}` : href}
      prefetch={selfLink ? false : rest.prefetch}
      onClick={handleClick}
    />
  );
}
