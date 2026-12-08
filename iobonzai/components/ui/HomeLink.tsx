"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, ComponentPropsWithoutRef } from "react";

type Props = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string;
  prefetch?: ComponentProps<typeof Link>["prefetch"];
};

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
 * On every other route home is still prefetched, so the way back stays fast.
 */
export default function HomeLink({ href, prefetch, ...rest }: Props) {
  const pathname = usePathname();
  if (pathname !== "/") return <Link {...rest} href={href} prefetch={prefetch} />;
  const hash = href.startsWith("/#") ? href.slice(1) : href.startsWith("#") ? href : null;
  // "#section", not "/#section": with a query string (?utm_…) the latter would reload the page.
  if (hash) return <a {...rest} href={hash} />;
  return <Link {...rest} href={href} prefetch={false} />;
}
