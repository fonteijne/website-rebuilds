import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps each page's content (every page.tsx, not the layout: layouts persist, so enter/exit would
 * never fire there). SPEC §3.8; Next 16.5 + React 19.3 <ViewTransition>
 * (node_modules/next/dist/docs/app/guides/view-transitions.md).
 *
 * Links tag the navigation (Link `transitionTypes`): DemoCtaLink and PageLink → "nav-forward",
 * HomeLink from another route → "nav-back"; same-page hash links → none. The type picks the class
 * of the exiting and entering page: "page-fwd" / "page-back" (CSS in app/styles/chrome.css: the
 * ≥1024 page turn, the phone fade + rise, a 150 ms crossfade without motion). Untyped transitions
 * (router.refresh, Suspense reveals) animate nothing (default "none").
 *
 * One wrapper <div>: React names the nearest DOM node(s), so the page is captured as one
 * snapshot instead of one per section. Browser Back/Forward does not animate (by design).
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "page-fwd", "nav-back": "page-back", default: "none" }}
      exit={{ "nav-forward": "page-fwd", "nav-back": "page-back", default: "none" }}
      default="none"
    >
      <div className="page">{children}</div>
    </ViewTransition>
  );
}
