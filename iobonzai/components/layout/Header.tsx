"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MQ } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScroll";
import { cta, nav, site } from "@/lib/content";
import Logo from "@/components/ui/Logo";
import Icon from "@/components/ui/Icon";

/**
 * Fixed header with an always-visible "Book a demo" (also on mobile: research shows the
 * best pages keep the demo CTA in the sticky header). No React state per scroll: a
 * ScrollTrigger toggles a data attribute only when the value changes.
 *
 * Mobile menu: dialog with focus trap, Esc to close, `inert` on <main>/<footer> and
 * Lenis paused while open (gsap-skills: gsap-react contextSafe for handlers).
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
      let scrolled = false;
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const next = self.scroll() > 24;
          if (next === scrolled) return;
          scrolled = next;
          el.toggleAttribute("data-scrolled", next);
        },
      });
    },
    { scope: ref },
  );

  const animatePanel = contextSafe((show: boolean) => {
    const panel = panelRef.current;
    if (!panel) return;
    const reduce = window.matchMedia(MQ.reduce).matches;
    const items = panel.querySelectorAll("[data-menu-item]");
    gsap.killTweensOf([panel, items]);
    if (show) {
      gsap.set(panel, { display: "flex" });
      if (reduce) {
        gsap.set([panel, items], { autoAlpha: 1, y: 0 });
        return;
      }
      gsap.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(items, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05, ease: "power3.out", delay: 0.05 });
    } else {
      if (reduce) {
        gsap.set(panel, { autoAlpha: 0, display: "none" });
        return;
      }
      gsap.to(panel, { autoAlpha: 0, duration: 0.25, ease: "power2.in", onComplete: () => gsap.set(panel, { display: "none" }) });
    }
  });

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const root = document.documentElement;
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    animatePanel(open);
    root.toggleAttribute("data-menu-open", open);
    main?.toggleAttribute("inert", open);
    footer?.toggleAttribute("inert", open);
    if (open) {
      lenis?.stop();
      const first = panelRef.current?.querySelector<HTMLElement>("a, button");
      first?.focus();
    } else {
      lenis?.start();
    }
    return () => {
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
    };
    // animatePanel is stable via contextSafe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lenis]);

  // Esc closes and returns focus to the toggle; Tab cycles inside the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = [
        toggleRef.current,
        ...Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")),
      ].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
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
    <header
      ref={ref}
      className="group/header fixed inset-x-0 top-0 z-50 border-b border-transparent transition-[background-color,border-color] duration-300 data-[scrolled]:border-sand/10 data-[scrolled]:bg-night/85 data-[scrolled]:backdrop-blur-md"
    >
      <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" aria-label={`${site.name} home`} className="-ml-1 flex shrink-0 items-center text-white" onClick={close}>
          <Logo className="h-11 w-auto lg:h-12" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.95rem] text-sand/80">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="rounded-full px-4 py-2 transition-colors hover:bg-white/5 hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={cta.expert.href}
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-[0.95rem] text-sand/80 transition-colors hover:text-white xl:inline-flex"
          >
            <Icon name="phone" className="size-4" />
            <span>
              {cta.expert.label} <span className="sr-only">at</span>
              <span className="ml-1 font-bold text-sand">{cta.expert.value}</span>
            </span>
          </a>
          <Link href={cta.header.href} className="btn btn-primary btn-sm" onClick={close}>
            {cta.header.label}
          </Link>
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

      <div
        ref={panelRef}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-lenis-prevent
        className="fixed inset-x-0 bottom-0 top-16 hidden flex-col overflow-y-auto bg-night px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6 opacity-0 lg:hidden"
      >
        <div aria-hidden className="glow-cobalt pointer-events-none absolute -right-24 top-10 size-[26rem] opacity-60" />
        <nav aria-label="Mobile" className="relative">
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} data-menu-item className="border-b border-sand/10">
                <Link href={item.href} onClick={close} className="flex items-center justify-between py-5 text-3xl tracking-tight text-white">
                  {item.label}
                  <Icon name="arrow" className="size-5 text-sky" />
                </Link>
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
          <Link href={cta.primary.href} onClick={close} className="btn btn-primary w-full">
            {cta.primary.label}
          </Link>
          <a href={cta.expert.href} className="btn btn-ghost w-full">
            <Icon name="phone" className="size-4" />
            {cta.expert.label}: {cta.expert.value}
          </a>
          <p className="mt-2 text-center text-sm text-sand/60">{cta.reassurance}</p>
        </div>
      </div>
    </header>
  );
}
