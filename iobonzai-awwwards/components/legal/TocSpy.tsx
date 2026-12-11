"use client";

import { useEffect } from "react";

/**
 * The active ToC item on a legal page (SPEC §5: one IntersectionObserver, no React state, no scroll
 * listener). A client leaf of LegalPage that renders nothing; it runs on every mount, also after a
 * client-side navigation, and disconnects on unmount. (Before: an inline next/script, whose loader
 * added ~1.9 KB gz to the legal routes' first-load JS.)
 *
 * The observer's root is the top 35 % of the viewport: whenever a heading crosses that line, the
 * last heading above it is the current section, and every ToC link to it gets
 * aria-current="location" (cobalt + indicator bar, app/styles/s-pages.css). No-op without
 * IntersectionObserver.
 */
export default function TocSpy() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"));
    const heads: HTMLElement[] = [];
    for (const a of links) {
      const h = document.getElementById(a.getAttribute("href")?.slice(1) ?? "");
      if (h && !heads.includes(h)) heads.push(h);
    }
    if (!heads.length) return;
    let current: string | undefined;
    const io = new IntersectionObserver(
      () => {
        const line = window.innerHeight * 0.35;
        let id = "";
        for (const h of heads) {
          if (h.getBoundingClientRect().top > line) break;
          id = h.id;
        }
        if (id === current) return;
        current = id;
        for (const a of links) {
          if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        }
      },
      { rootMargin: "0px 0px -65% 0px" },
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, []);
  return null;
}
