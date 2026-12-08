"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * next/link for links to the home page ("/" and "/#section": logo and section links).
 *
 * On "/" itself the default viewport prefetch fetched the page that is already open (~40 KB of
 * RSC in three requests right after load). Same-page hash links never need it: Lenis anchors and
 * Next's same-path hash handling scroll without fetching. On every other route home is still
 * prefetched, so the way back stays fast.
 */
export default function HomeLink(props: ComponentProps<typeof Link>) {
  const pathname = usePathname();
  return <Link {...props} prefetch={pathname === "/" ? false : props.prefetch} />;
}
