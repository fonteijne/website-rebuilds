"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, ComponentPropsWithoutRef, MouseEvent } from "react";
import type Lenis from "lenis";
import { focusNewContent, useLenis } from "@/components/providers/SmoothScroll";
import { prefersReducedMotion } from "@/lib/gsap";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  prefetch?: ComponentProps<typeof Link>["prefetch"];
};

/** True when `href` points at the page that is open ("#x", "/get-in-touch" on /get-in-touch). */
export function isOpenPage(pathname: string, href: string) {
  const path = href.split(/[?#]/)[0];
  return path === "" || path === pathname;
}

/**
 * A link to the page that is open (logo on "/", "Get in touch" on /get-in-touch) did nothing
 * visible but still fetched the page's RSC. Instead: back to the top of this page, without a
 * request, the hash dropped (one history entry, as a link would add), and focus on <main> so the
 * next Tab starts at the top. Modified clicks keep their native behaviour (new tab). Runs a frame
 * later: a click in the open mobile menu first closes it (Lenis running again, page no longer
 * aria-hidden), as in DemoCtaLink.
 */
function toTopOfOpenPage(e: MouseEvent<HTMLAnchorElement>, lenis: Lenis | null) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  requestAnimationFrame(() => {
    const { pathname, search, hash } = window.location;
    if (hash) window.history.pushState(window.history.state, "", pathname + search);
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    focusNewContent(null);
  });
}

/**
 * next/link with the site's one prefetch rule: never prefetch the page that is already open (the
 * default viewport prefetch fetched it again in the background). For links that are not to home
 * or /demo, e.g. "Get in touch" in the footer and the menu (no self-prefetch on /get-in-touch).
 * On the open page itself the link scrolls back to the top (toTopOfOpenPage). HomeLink and
 * DemoCtaLink apply the same rule.
 */
export function PageLink({ href, prefetch, onClick, ...rest }: Props) {
  const pathname = usePathname();
  const lenis = useLenis();
  const open = isOpenPage(pathname, href);
  return (
    <Link
      {...rest}
      href={href}
      prefetch={open ? false : prefetch}
      onClick={(e) => {
        onClick?.(e);
        if (open) toTopOfOpenPage(e, lenis);
      }}
    />
  );
}

/**
 * Links to the home page ("/" and "/#section": logo and section links).
 *
 * On "/" itself:
 * - "/#section" is a plain <a href="#section">: a native fragment navigation moves the browser's
 *   focus starting point to the section (the next Tab continues there, not back at the link) and
 *   sets :target. Lenis (anchors: true) still smooth-scrolls; without Lenis html's
 *   scroll-padding-top keeps the section clear of the header. next/link's client-side hash
 *   navigation left focus behind and registered the link for a prefetch of the open page.
 *   SmoothScroll copies Next's router state onto the new history entry (Back/Forward keep working).
 * - "/" is a plain <a> that scrolls back to the top (toTopOfOpenPage): as a next/link it did nothing
 *   visible from mid-page and fetched the open page's RSC (and its viewport prefetch ~40 KB more).
 * On every other route home is not prefetched when the link scrolls into view either: that cost
 * 60-80 KB of JS + RSC per page right after load on mobile, competing with the lazy images, for a
 * secondary path (only /demo, the conversion path, keeps its viewport prefetch). In Next 16
 * prefetch={false} also turns off Link's hover/touch prefetch, so mouse hover and keyboard focus
 * prefetch home here instead (intent; touchstart is left out: a scroll gesture starting on the
 * footer links would fetch it after all). The legal pages' "Back to iO Bonzai" link uses HomeLink too.
 */
export default function HomeLink({ href, prefetch, onMouseEnter, onFocus, onClick, ...rest }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  if (pathname !== "/") {
    const intent = () => {
      if (prefetch === false) return;
      router.prefetch(href.split("#")[0] || "/");
    };
    return (
      <Link
        {...rest}
        href={href}
        prefetch={prefetch ?? false}
        onClick={onClick}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          intent();
        }}
        onFocus={(e) => {
          onFocus?.(e);
          // Keyboard focus only: opening the menu by tap focuses its first link (a home link).
          if (e.currentTarget.matches(":focus-visible")) intent();
        }}
      />
    );
  }
  const hash = href.startsWith("/#") ? href.slice(1) : href.startsWith("#") ? href : null;
  // "#section", not "/#section": with a query string (?utm_…) the latter would reload the page.
  if (hash) return <a {...rest} onClick={onClick} onMouseEnter={onMouseEnter} onFocus={onFocus} href={hash} />;
  // "/" on "/" (logo): back to the top, no request for the open page (see toTopOfOpenPage).
  return (
    <a
      {...rest}
      onMouseEnter={onMouseEnter}
      onFocus={onFocus}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        toTopOfOpenPage(e, lenis);
      }}
    />
  );
}
