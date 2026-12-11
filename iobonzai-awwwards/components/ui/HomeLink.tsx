"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, ComponentPropsWithoutRef, MouseEvent } from "react";
import type Lenis from "lenis";
import { focusNewContent, useLenis } from "@/components/providers/SmoothScroll";
import { prefersReducedMotion } from "@/lib/motion";

type LinkProps = ComponentProps<typeof Link>;

export type HomeLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  prefetch?: LinkProps["prefetch"];
  /**
   * View Transition types for the navigation (SPEC §3.8). Defaults: HomeLink → ["nav-back"],
   * PageLink → ["nav-forward"]. Same-page links never get one.
   */
  transitionTypes?: string[];
};

/** True when `href` points at the page that is open ("#x", "/get-in-touch" on /get-in-touch). */
export function isOpenPage(pathname: string, href: string) {
  const path = href.split(/[?#]/)[0];
  return path === "" || path === pathname;
}

/**
 * A link to the page that is open did nothing visible but still fetched the page's RSC. Instead:
 * back to the top of this page, without a request, the hash dropped, and focus on <main>.
 * Modified clicks keep their native behaviour. Runs a frame later: a click in the open mobile menu
 * first closes it (Lenis running again, page no longer aria-hidden).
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
 * next/link with the site's prefetch rule (site 1): never prefetch the page that is already open.
 * For links to other pages than home or /demo: "Get in touch", legal pages. On the open page
 * itself the link scrolls back to the top. Navigations to another route carry the "nav-forward"
 * View Transition type (the page-turn, SPEC §3.8).
 */
export function PageLink({ href, prefetch, onClick, transitionTypes = ["nav-forward"], ...rest }: HomeLinkProps) {
  const pathname = usePathname();
  const lenis = useLenis();
  const open = isOpenPage(pathname, href);
  return (
    <Link
      {...rest}
      href={href}
      prefetch={open ? false : prefetch}
      transitionTypes={open ? undefined : transitionTypes}
      onClick={(e) => {
        onClick?.(e);
        if (open) toTopOfOpenPage(e, lenis);
      }}
    />
  );
}

/**
 * Links to the home page ("/" and "/#section": logo, nav, Contents and section links). Site 1.
 *
 * On "/" itself:
 * - "/#section" is a plain <a href="#section">: a native fragment navigation (focus starting
 *   point, :target); Lenis (anchors: true) smooth-scrolls; no View Transition.
 * - "/" is a plain <a> that scrolls back to the top (no request for the open page).
 * On every other route: next/link with the "nav-back" View Transition type, no viewport prefetch;
 * mouse hover and keyboard focus prefetch home instead (intent).
 */
export default function HomeLink({
  href,
  prefetch,
  onMouseEnter,
  onFocus,
  onClick,
  transitionTypes = ["nav-back"],
  ...rest
}: HomeLinkProps) {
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
        transitionTypes={transitionTypes}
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
