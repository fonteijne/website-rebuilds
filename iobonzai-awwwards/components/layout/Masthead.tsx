"use client";

import { useCallback, useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { useGsapRunner, motionAllowed, durScale, EASE, type Gsap } from "@/lib/motion";
import { followFragment, useLenis } from "@/components/providers/SmoothScroll";
import { usePicks } from "@/lib/demo-picks";
import { cta, nav, site, ui } from "@/lib/content";
import Logo from "@/components/ui/Logo";
import Icon from "@/components/ui/Icon";
import HomeLink, { PageLink } from "@/components/ui/HomeLink";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import { BtnInner, btnClass } from "@/components/ui/Button";
import Reassurance from "@/components/ui/Reassurance";
import MotionToggle from "@/components/ui/MotionToggle";
import Magnet from "@/components/fx/Magnet";
import ChapterNav from "@/components/layout/ChapterNav";

/** Hides everything outside the header from screen readers while the menu is open (see the notes below). */
function setPageHidden(on: boolean) {
  for (const el of [document.getElementById("main"), document.getElementById("site-footer")]) {
    if (on) el?.setAttribute("aria-hidden", "true");
    else el?.removeAttribute("aria-hidden");
  }
}

/**
 * The masthead (SPEC §3.2, §3.4): fixed, opaque sand, always showing "Book my demo".
 * gsap-skills: gsap-react (useGSAP + scope, contextSafe for the menu handlers).
 *
 * - Never a transform, filter or backdrop-filter on <header>: it would become the containing
 *   block of the fixed menu panel. viewTransitionName "masthead" anchors it during page turns.
 * - data-scrolled (scrollY > 24): an IntersectionObserver on a 1px sentinel at top: 24px of the
 *   document (no ScrollTrigger, no scroll listener); CSS adds the bottom rule.
 * - Scroll progress: a 2px cobalt bar on a CSS scroll(root) timeline (chrome.css, fxl only).
 * - Demo picks (P2): a count bubble on the CTA + aria-describedby with ui.picks.count(n).
 *
 * Mobile menu (below 1024), mechanics copied from site 1's Header: disclosure pattern (toggle with
 * aria-expanded/aria-controls) plus a focus trap, not an aria-modal dialog. While open: aria-hidden
 * on <main> and the footer (never `inert`: un-inerting ~1,800 elements cost 60-140 ms per tap at
 * 4x CPU), a Tab trap across the header controls and the panel, Esc closes and returns focus to the
 * toggle, Lenis stopped plus html[data-menu-open] (overflow: clip). Focus moves to the first item
 * on open. A menu section link closes the menu in the tap and navigates one frame later
 * (followFragment). The open state is committed in the click frame; the night prelayer and the
 * sand panel then slide down (yPercent -100 → 0, 0.6 s expo.out, panel 0.06 s behind) and the
 * items rise through masks. Reduced motion: instant.
 */
export default function Masthead() {
  const ref = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const picks = usePicks();
  const picksId = useId();

  // data-scrolled from a sentinel (IntersectionObserver: async, never forces a layout).
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const header = ref.current;
    if (!sentinel || !header) return;
    const io = new IntersectionObserver(([entry]) => {
      header.toggleAttribute("data-scrolled", !entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  const runGsap = useGsapRunner(ref);

  // Display via GSAP's inline style (never visibility/autoAlpha): the panel and its links must be
  // focusable the moment it opens. GSAP loads after `load` + idle (lib/motion); a tap before that
  // shows or hides the panel at once (the reduced-motion path), without waiting for the chunk.
  const animatePanel = (show: boolean) => {
    const panel = panelRef.current;
    const pre = preRef.current;
    if (!panel || !pre) return;
    const ran = runGsap((gsap) => animateWith(gsap, show, panel, pre));
    if (!ran) for (const el of [pre, panel]) el.style.display = show ? "flex" : "none";
  };

  const animateWith = (gsap: Gsap, show: boolean, panel: HTMLDivElement, pre: HTMLDivElement) => {
    const items = panel.querySelectorAll("[data-menu-item]");
    const rest = panel.querySelectorAll("[data-menu-rest]");
    gsap.killTweensOf([panel, pre, items, rest]);
    const animate = motionAllowed();
    const k = durScale();
    if (show) {
      gsap.set([pre, panel], { display: "flex", yPercent: animate ? -100 : 0 });
      if (!animate) {
        gsap.set(items, { yPercent: 0 });
        gsap.set(rest, { opacity: 1, y: 0 });
        return;
      }
      gsap.to(pre, { yPercent: 0, duration: 0.6 * k, ease: EASE.out });
      gsap.to(panel, { yPercent: 0, duration: 0.6 * k, ease: EASE.out, delay: 0.06 });
      gsap.fromTo(items, { yPercent: 105 }, { yPercent: 0, duration: 0.7 * k, ease: EASE.out, stagger: 0.05, delay: 0.12 });
      gsap.fromTo(rest, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 * k, ease: EASE.out, delay: 0.3 });
    } else {
      if (!animate) {
        gsap.set([pre, panel], { display: "none" });
        return;
      }
      gsap.to(panel, { yPercent: -100, duration: 0.4 * k, ease: EASE.inOut });
      gsap.to(pre, {
        yPercent: -100,
        duration: 0.4 * k,
        ease: EASE.inOut,
        delay: 0.06,
        onComplete: () => gsap.set([pre, panel], { display: "none" }),
      });
    }
  };

  // Passed to the header and menu links: with the menu open it releases the page synchronously,
  // inside the click, so what the link does next lands in an unlocked page.
  const close = useCallback(() => {
    if (!open) return;
    lenis?.start(); // before the attribute writes: start() reads the scroll position (layout)
    document.documentElement.removeAttribute("data-menu-open");
    setPageHidden(false);
    setOpen(false);
  }, [open, lenis]);

  // Menu section links on "/": close in the tap, follow the link once that frame has painted.
  const followMenuLink = (e: MouseEvent<HTMLAnchorElement>) => {
    const url = new URL(e.currentTarget.href);
    const here = window.location;
    const samePage = url.hash !== "" && url.pathname === here.pathname && url.search === here.search;
    if (!samePage || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return close();
    e.preventDefault();
    e.stopPropagation();
    close();
    requestAnimationFrame(() => window.setTimeout(() => followFragment(url, lenis)));
  };

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      lenis?.start();
      animatePanel(false);
      root.removeAttribute("data-menu-open");
      setPageHidden(false);
      return;
    }
    lenis?.stop();
    animatePanel(true);
    root.setAttribute("data-menu-open", "");
    setPageHidden(true);
    panelRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus({ preventScroll: true });
    return () => setPageHidden(false);
    // animatePanel only reads refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lenis]);

  // Esc closes and returns focus to the toggle; Tab cycles through the visible header controls and
  // the panel (the page behind is only aria-hidden, so this trap keeps the keyboard out of it).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      const header = ref.current;
      if (e.key !== "Tab" || !header) return;
      const focusables = Array.from(header.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !focusables.includes(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Browser Back/Forward while open: release the page in the popstate itself.
  useEffect(() => {
    if (!open) return;
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, [open, close]);

  // Close the menu when the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const count = picks.length;

  return (
    <>
      {/* Scroll sentinel: 1px at top 24px of the document (data-scrolled). */}
      <span ref={sentinelRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-6 h-px w-px" />
      <header
        ref={ref}
        data-surface="paper"
        data-open={open || undefined}
        className="masthead fixed inset-x-0 top-0 z-(--z-header)"
        style={{ viewTransitionName: "masthead" }}
      >
        <div className="masthead-bar page-grid relative flex h-(--header-h) items-center justify-between gap-2 bg-(--bg) lg:gap-6">
          <HomeLink
            href="/"
            aria-label={`${site.name} home`}
            className="masthead-logo flex h-11 shrink-0 items-center"
            onClick={close}
          >
            {/* Height in app/styles/chrome.css (.masthead-logo svg; 34–44 px by viewport width). */}
            <Logo className="w-auto" />
          </HomeLink>

          <ChapterNav />

          <nav aria-label={ui.nav.main} className="hidden lg:block">
            <ul className="flex items-center gap-5 xl:gap-6">
              {nav.map((item) => (
                <li key={item.href}>
                  <HomeLink href={item.href} className="label masthead-nav-link roll-host inline-flex min-h-11 min-w-11 items-center justify-center text-(--fg)">
                    <span className="roll">
                      <span>{item.label}</span>
                      <span aria-hidden="true">{item.label}</span>
                    </span>
                  </HomeLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 lg:gap-6">
            <a
              href={site.phoneHref}
              className="hidden min-h-11 items-center whitespace-nowrap text-[0.875rem] font-semibold tabular-nums text-(--fg) underline-offset-4 hover:underline xl:inline-flex"
            >
              <span className="sr-only">{cta.expert.label}: </span>
              {site.phone}
            </a>
            {/* Magnet only ≥1024: below that the menu toggle sits 8 px away and a pull toward it would
                cover it. Max pull ≈ (81 + 16) / 8 ≈ 12 px across the 24 px gap to the phone link (or the
                nav at 1024 to 1279), so ≥ 12 px always stays between them. */}
            <Magnet strength={8} padding={16} desktopOnly>
              <DemoCtaLink
                href={cta.header.href}
                className={btnClass("primary", "compact", "masthead-cta")}
                onClick={close}
                aria-describedby={count ? picksId : undefined}
              >
                <BtnInner>{cta.header.label}</BtnInner>
                {count ? (
                  <span key={count} aria-hidden="true" className="picks-bubble">
                    {count}
                  </span>
                ) : null}
              </DemoCtaLink>
            </Magnet>
            {count ? (
              <span id={picksId} className="sr-only">
                {ui.picks.count(count)}
              </span>
            ) : null}
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle inline-flex h-11 min-w-11 items-center justify-center gap-2 border border-(--ui-border) px-[11px] text-(--fg) lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? ui.menu.close : ui.menu.open}
              onClick={() => setOpen((v) => !v)}
            >
              <span aria-hidden="true" className="label hidden text-(--fg) min-[480px]:inline">
                {ui.menu.label}
              </span>
              <Icon name={open ? "close" : "menu"} className="size-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <span aria-hidden="true" className="masthead-progress" />

        {/* Night prelayer + sand panel: fixed below the bar, slid down by GSAP (display set inline). */}
        <div ref={preRef} aria-hidden="true" className="menu-prelayer fixed inset-x-0 bottom-0 top-(--header-h) hidden bg-night lg:hidden" />
        <div
          ref={panelRef}
          id="mobile-menu"
          data-surface="paper"
          data-lenis-prevent
          className="menu-panel fixed inset-x-0 bottom-0 top-(--header-h) hidden flex-col overflow-y-auto overflow-x-clip overscroll-contain px-(--margin) pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 lg:hidden"
        >
          <nav aria-label={ui.nav.mobile}>
            <ul className="border-t border-(--rule)">
              {nav.map((item, i) => (
                <li key={item.href} className="border-b border-(--rule)">
                  <HomeLink href={item.href} onClick={followMenuLink} className="menu-link flex min-h-14 items-center py-3 text-(--fg)">
                    <span className="block w-full overflow-clip pb-[0.12em]">
                      <span data-menu-item className="flex items-baseline gap-4">
                        <span aria-hidden="true" className="fig w-8 shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="fs-index">{item.label}</span>
                      </span>
                    </span>
                  </HomeLink>
                </li>
              ))}
            </ul>
            <PageLink
              href={cta.contact.href}
              onClick={close}
              className="menu-link mt-4 inline-flex min-h-11 items-center gap-2 text-[1.125rem] font-semibold text-(--fg)"
            >
              {cta.contact.label}
              <Icon name="arrow" className="size-4" strokeWidth={1.8} />
            </PageLink>
          </nav>

          <div data-menu-rest className="mt-auto flex flex-col gap-4 pt-10">
            <DemoCtaLink href={cta.primary.href} onClick={close} className={btnClass("primary", "lg", "w-full")}>
              <BtnInner icon="arrow">{cta.primary.label}</BtnInner>
            </DemoCtaLink>
            <a
              href={site.phoneHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 text-[1rem] font-semibold tabular-nums text-(--fg)"
            >
              <Icon name="phone" className="size-4 shrink-0 text-(--link)" />
              <span>
                <span className="max-[399px]:sr-only">{cta.expert.label}: </span>
                <span className="whitespace-nowrap">{site.phone}</span>
              </span>
            </a>
            <p className="text-center text-(--fg-2)">
              <Reassurance className="justify-center" />
            </p>
            <MotionToggle className="self-center" />
          </div>
        </div>
      </header>
    </>
  );
}
