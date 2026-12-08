"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import { cta, nav, site } from "@/lib/content";
import Logo from "@/components/ui/Logo";
import Icon from "@/components/ui/Icon";
import HomeLink from "@/components/ui/HomeLink";
import DemoCtaLink from "@/components/ui/DemoCtaLink";

/** Makes everything outside the header inert while the menu is open (see the Header notes below). */
function setPageInert(on: boolean) {
  document.getElementById("main")?.toggleAttribute("inert", on);
  document.querySelector("footer")?.toggleAttribute("inert", on);
}

/**
 * Fixed header with an always-visible demo CTA (also on mobile: research shows the best pages
 * keep the demo CTA in the sticky header). No React state per scroll: a ScrollTrigger toggles a
 * data attribute only when the value changes, also after every refresh (resize, rotation, route
 * change to a hash).
 *
 * The scrolled background + blur sit on their own layer, never on <header>: a backdrop-filter
 * (or filter/transform) on <header> makes it the containing block of the fixed #mobile-menu,
 * which then shrank to a 64px strip once the page was scrolled.
 *
 * Mobile menu: disclosure pattern (toggle with aria-expanded/aria-controls) plus a focus trap,
 * not an aria-modal dialog. The visible close control is the toggle in the header bar, outside
 * the panel: aria-modal hides it in screen readers that honour aria-modal (VoiceOver) and is
 * ignored by others. Instead the browser itself makes the menu modal for every AT, keyboard and
 * pointer: `inert` on <main>/<footer> (set one frame after opening, see the INP note below), while
 * the header bar (logo, CTA, close toggle) stays reachable. Focus moves to the first menu link on
 * open, Tab cycles through the visible header controls, Esc closes and returns focus to the toggle,
 * and the page behind is locked while open: Lenis paused plus html[data-menu-open] (overflow: clip
 * in globals.css, the lock under reduced motion) (gsap-skills: gsap-react contextSafe for handlers).
 */
export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();

  const { contextSafe } = useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      let scrolled: boolean | null = null;
      const sync = (y: number) => {
        const next = y > 24;
        if (next === scrolled) return;
        scrolled = next;
        el.toggleAttribute("data-scrolled", next);
      };
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => sync(self.scroll()),
        // refresh() (resize, rotation, route change) scrolls to 0 to measure and fires onUpdate
        // there; onRefresh runs once the real position is back, so re-read it then.
        onRefresh: () => sync(window.scrollY),
      });
      // Also right after mount (a reload or deep link lands mid-page).
      sync(window.scrollY);
    },
    { scope: ref },
  );

  // Show/hide with display + opacity only, never visibility (autoAlpha): the panel and its links
  // must be focusable the moment it opens. A visibility change waits for the tween (or, under
  // reduced motion, for the global 0.01ms transition) and focus() on a hidden element silently fails.
  const animatePanel = contextSafe((show: boolean) => {
    const panel = panelRef.current;
    if (!panel) return;
    const reduce = window.matchMedia(MQ.reduce).matches;
    const items = panel.querySelectorAll("[data-menu-item]");
    gsap.killTweensOf([panel, items]);
    if (show) {
      gsap.set(panel, { display: "flex", opacity: reduce ? 1 : 0 });
      if (reduce) {
        gsap.set(items, { opacity: 1, y: 0 });
        return;
      }
      gsap.to(panel, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(items, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power3.out", delay: 0.05 });
    } else {
      if (reduce) {
        gsap.set(panel, { opacity: 0, display: "none" });
        return;
      }
      gsap.to(panel, { opacity: 0, duration: 0.25, ease: "power2.in", onComplete: () => gsap.set(panel, { display: "none" }) });
    }
  });

  // Passed to the header and menu links. With the menu open it releases the page synchronously,
  // inside the click: the click then reaches Lenis' anchor handler (on window) with Lenis running
  // (a stopped Lenis ignores "#section" links) and the browser's fragment navigation lands in an
  // unlocked page with a <main> that is no longer inert. The effect below repeats this on commit
  // (a no-op by then).
  const close = useCallback(() => {
    if (!open) return;
    lenis?.start(); // before the attribute writes: start() reads the scroll position (layout)
    document.documentElement.removeAttribute("data-menu-open");
    setPageInert(false);
    setOpen(false);
  }, [open, lenis]);

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
      lenis?.start(); // first, as on open: it reads the scroll position before the writes below
      animatePanel(false);
      root.removeAttribute("data-menu-open");
      setPageInert(false);
      return;
    }
    // INP: Lenis first (stop() reads the scroll position, a forced layout that is still cheap here),
    // then the panel and the scroll lock on <html> (synchronous, also under reduced motion), then focus.
    lenis?.stop();
    animatePanel(true);
    root.setAttribute("data-menu-open", "");
    // Synchronous: the panel is display:flex and not inert by now (see animatePanel).
    panelRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
    // inert on <main>/<footer> restyles ~1800 elements (60-140 ms at 4x CPU, inside the click's
    // frame it was most of the menu's INP). Set it after the panel's first paint instead: until
    // then the full-screen panel takes the pointer and the Tab trap below keeps the keyboard in.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => setPageInert(true));
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      setPageInert(false);
    };
    // animatePanel is stable via contextSafe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lenis]);

  // Esc closes and returns focus to the toggle; Tab cycles through the visible header controls
  // (logo, CTA, toggle) and the panel. The rest of the page is inert while open (from the frame
  // after opening; this trap already covers the keyboard before that).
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
      // getClientRects() skips controls that are display:none at this width (desktop nav, phone link).
      const focusables = Array.from(
        header.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((el) => el.getClientRects().length > 0);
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

  // Close the menu when the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header ref={ref} data-open={open || undefined} className="group/header fixed inset-x-0 top-0 z-50">
      {/* Scrolled background layer (see the note above: no backdrop-filter on <header>). */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 border-b border-transparent transition-colors duration-300 group-data-[scrolled]/header:border-sand/10 group-data-[scrolled]/header:bg-night/85 group-data-[scrolled]/header:backdrop-blur-md"
      />

      {/*
        Bar above the full-screen panel (z-10), opaque while the menu is open so scrolled menu
        content never shows behind the logo. Below 360px the logo, gap and CTA are a bit smaller
        so "Book my demo" + the 44px toggle fit inside the 320px viewport.
      */}
      <div className="container-x relative z-10 flex h-16 items-center justify-between gap-4 transition-colors duration-300 group-data-[open]/header:bg-night max-[360px]:gap-3 lg:h-20">
        <HomeLink href="/" aria-label={`${site.name} home`} className="-ml-1 flex shrink-0 items-center text-white" onClick={close}>
          <Logo className="h-11 w-auto max-[360px]:h-9 lg:h-12" />
        </HomeLink>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.95rem] text-sand/80">
            {nav.map((item) => (
              <li key={item.href}>
                <HomeLink href={item.href} className="rounded-full px-4 py-2 transition-colors hover:bg-white/5 hover:text-white">
                  {item.label}
                </HomeLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={cta.expert.href}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-[0.95rem] text-sand/80 transition-colors hover:text-white xl:inline-flex"
          >
            <Icon name="phone" className="size-4 shrink-0" />
            <span>
              {cta.expert.label} <span className="sr-only">at</span>
              <span className="ml-1 font-bold text-sand">{cta.expert.value}</span>
            </span>
          </a>
          <DemoCtaLink href={cta.header.href} className="btn btn-primary btn-sm max-[360px]:px-3.5 max-[360px]:text-sm" onClick={close}>
            {cta.header.label}
          </DemoCtaLink>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full border border-sand/15 text-sand transition-colors hover:bg-white/5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} className="size-5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/*
        Fixed to the viewport (inset-0, full height) at any scroll position: nothing on <header>
        creates a containing block. pt-22 = the 64px bar + 24px. inert while closed, so the links
        are out of the tab order and unclickable during the fade-out too.
      */}
      <div
        ref={panelRef}
        id="mobile-menu"
        inert={!open}
        data-lenis-prevent
        className="fixed inset-0 hidden flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-night px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-22 opacity-0 lg:hidden"
      >
        <div aria-hidden className="glow-cobalt pointer-events-none absolute -right-24 top-26 size-[26rem] opacity-60" />
        <nav aria-label="Mobile" className="relative">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} data-menu-item className="border-b border-sand/10">
                <HomeLink href={item.href} onClick={close} className="flex items-center justify-between py-5 text-3xl tracking-tight text-white">
                  {item.label}
                  <Icon name="arrow" className="size-5 text-sky" />
                </HomeLink>
              </li>
            ))}
            <li data-menu-item className="border-b border-sand/10">
              <Link href={cta.contact.href} onClick={close} className="flex items-center justify-between py-5 text-3xl tracking-tight text-white">
                {cta.contact.label}
                <Icon name="arrow" className="size-5 text-sky" />
              </Link>
            </li>
          </ul>
        </nav>
        <div data-menu-item className="relative mt-auto flex flex-col gap-3 pt-10">
          <DemoCtaLink href={cta.primary.href} onClick={close} className="btn btn-primary w-full">
            {cta.primary.label}
          </DemoCtaLink>
          {/*
            Below 400px only the number is visible (the label stays for screen readers): with it the
            pill overflowed at 320 and squashed the icon up to 390. whitespace-normal: if a wider
            font still does not fit, the label wraps instead of running past the border.
          */}
          <a href={cta.expert.href} className="btn btn-ghost w-full">
            <Icon name="phone" className="size-4 shrink-0" />
            <span className="whitespace-normal text-center">
              <span className="max-[399px]:sr-only">{cta.expert.label}: </span>
              <span className="whitespace-nowrap">{cta.expert.value}</span>
            </span>
          </a>
          <p className="mt-2 text-center text-sm text-sand/60">{cta.reassurance}</p>
        </div>
      </div>
    </header>
  );
}
