"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, ComponentPropsWithoutRef } from "react";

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
 * next/link with the site's one prefetch rule: never prefetch the page that is already open (the
 * default viewport prefetch fetched it again in the background). For links that are not to home
 * or /demo, e.g. "Get in touch" in the footer and the menu (no self-prefetch on /get-in-touch).
 * HomeLink and DemoCtaLink apply the same rule.
 */
export function PageLink({ href, prefetch, ...rest }: Props) {
  const pathname = usePathname();
  return <Link {...rest} href={href} prefetch={isOpenPage(pathname, href) ? false : prefetch} />;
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
 * - "/" stays a next/link, without prefetch: the default viewport prefetch fetched the page that is
 *   already open (~40 KB of RSC in three requests right after load).
 * On every other route home is not prefetched when the link scrolls into view either: that cost
 * 60-80 KB of JS + RSC per page right after load on mobile, competing with the lazy images, for a
 * secondary path (only /demo, the conversion path, keeps its viewport prefetch). In Next 16
 * prefetch={false} also turns off Link's hover/touch prefetch, so mouse hover and keyboard focus
 * prefetch home here instead (intent; touchstart is left out: a scroll gesture starting on the
 * footer links would fetch it after all). The legal pages' "Back to iO Bonzai" link uses HomeLink too.
 */
export default function HomeLink({ href, prefetch, onMouseEnter, onFocus, ...rest }: Props) {
  const pathname = usePathname();
  const router = useRouter();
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
  if (hash) return <a {...rest} onMouseEnter={onMouseEnter} onFocus={onFocus} href={hash} />;
  return <Link {...rest} onMouseEnter={onMouseEnter} onFocus={onFocus} href={href} prefetch={false} />;
}
