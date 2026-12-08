"use client";

/**
 * ProductTabs (Platform section): WAI-ARIA tabs (APG "tabs with automatic activation") for Chat / Apps / Connect.
 *    - Panel CONTENT is rendered by the server (Platform.tsx) and passed in as `panels`, so the
 *      copy, icons and next/image markup never ship as client JS. This component only owns the
 *      tablist, the tabpanel wrappers and the switch animation.
 *    - All panels are in the server HTML; inactive ones get the `hidden` attribute.
 *    - Keyboard: Left/Right (+ Up/Down when the list is vertical on lg), Home/End move focus and
 *      activate; roving tabindex. No auto-advance (WCAG 2.2.2).
 *    - Switch animation (gsap-react: contextSafe; gsap-performance: transform/opacity only):
 *      outgoing [data-tab-item] children fade/slide 12px out, incoming ones stagger in.
 *      Reduced motion: instant swap. React state changes only on click/keydown, never per frame.
 *      Mid-switch the panels' `hidden` attributes are swapped directly (one DOM write, no flushSync
 *      re-render inside the ticker) and `shown` follows in a normal render with the same values.
 *      Items of hidden panels stay parked at the entrance start state (set once at idle, and again
 *      when a panel goes out), so a switch never has to re-read transforms (no clearProps).
 *    - Accessible name: aria-label "Bonzai Chat" (a plain string; Chrome glued the labelledby
 *      text into "BonzaiChat"); the visible tagline is the description (aria-describedby). axe's
 *      label-content-name-mismatch can still note the tagline at lg: accepted, since the name
 *      starts with the visible label (WCAG 2.5.3) and the tagline is announced as description.
 *    - Deep link (#platform, also after a client navigation): visible at once, no entrance.
 */
import { useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP, useIdleGSAP, MQ, prefersReducedMotion, isDeepTarget } from "@/lib/gsap";

export type ProductTab = {
  id: string;
  name: string;
  nameStrong: string;
  tagline: string;
  /** Decorative icon, rendered on the server. */
  icon: ReactNode;
};

type Props = {
  tabs: ProductTab[];
  /** Server-rendered panel contents, same order as `tabs`. Children marked [data-tab-item] animate on switch. */
  panels: ReactNode[];
  /** Prefix for the tab/panel ids (`${idPrefix}-tab-chat`, `${idPrefix}-panel-chat`). */
  idPrefix: string;
  /** Id of the visible heading that names the tablist. */
  labelledBy: string;
  className?: string;
};

/* lg and up: the tablist is a vertical column (aria-orientation + Up/Down keys follow it). */
const subscribeDesktop = (cb: () => void) => {
  const mql = window.matchMedia(MQ.desktop);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(MQ.desktop).matches,
    () => false,
  );

const ITEM = "[data-tab-item]";
/** Entrance start state of the tab items; items of hidden panels wait in it. */
const PARKED = { autoAlpha: 0, y: 12 } as const;

export default function ProductTabs({ tabs, panels, idPrefix, labelledBy, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const switchTl = useRef<gsap.core.Animation | null>(null);

  /** `selected` drives aria-selected/tabindex at once; `shown` un-hides the panel after the exit tween. */
  const [selected, setSelected] = useState(0);
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const vertical = useIsDesktop();

  // Deep link after a client navigation (pushState sets no :target, so the CSS shortcut misses
  // it): show the root at once instead of after the idle setup.
  useGSAP(
    () => {
      const el = root.current;
      if (el && isDeepTarget(el)) gsap.set(el, { autoAlpha: 1 });
    },
    { scope: root },
  );

  // Entrance: tabs and panel rise in once (Reveal pattern). Root starts hidden via [data-reveal].
  const { contextSafe } = useIdleGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // Park the items of the hidden panels once, so the first switch doesn't parse them
      // (they are inside `hidden` panels: nothing visible changes). Not under reduced motion.
      if (!prefersReducedMotion()) {
        panelRefs.current.forEach((panel, i) => {
          if (panel && i !== shownRef.current) gsap.set(panel.querySelectorAll(ITEM), { ...PARKED });
        });
      }
      const mm = gsap.matchMedia();
      // `motion` is listed so one condition always matches: matchMedia only calls back
      // when at least one query matches (with just reduce/small, desktop would never run).
      mm.add({ motion: MQ.motion, reduce: MQ.reduce, small: MQ.small }, (ctx) => {
        const { reduce, small } = ctx.conditions as { reduce: boolean; small: boolean };
        gsap.set(el, { autoAlpha: 1 });
        // Reduced motion, or a deep link (#platform): already on screen (globals.css, or the sync
        // effect above after a client navigation), no entrance.
        if (reduce || isDeepTarget(el)) return;
        // opacity (not autoAlpha): the tab buttons stay focusable before they scroll into view.
        gsap.from(el.querySelectorAll("[data-tab-btn], [data-tab-stage]"), {
          opacity: 0,
          y: small ? 18 : 32,
          duration: small ? 0.75 : 1,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const itemsOf = (i: number) =>
    Array.from(panelRefs.current[i]?.querySelectorAll<HTMLElement>(ITEM) ?? []);
  const allItems = () => panelRefs.current.flatMap((_, i) => itemsOf(i));

  const activate = contextSafe((next: number) => {
    setSelected(next);
    const current = shownRef.current;
    switchTl.current?.kill();

    if (prefersReducedMotion()) {
      gsap.set(allItems(), { clearProps: "opacity,visibility,transform" });
      shownRef.current = next;
      setShown(next);
      return;
    }

    // Back to the panel that is still on screen (fast double press): just settle it again.
    if (next === current) {
      switchTl.current = gsap.to(itemsOf(current), {
        autoAlpha: 1,
        y: 0,
        duration: 0.3,
        stagger: 0.03,
        overwrite: "auto",
      });
      return;
    }

    const outgoing = itemsOf(current);
    const incoming = itemsOf(next);
    const heightBefore = root.current?.offsetHeight ?? 0;

    switchTl.current = gsap
      .timeline({ defaults: { overwrite: "auto" } })
      .to(outgoing, { autoAlpha: 0, y: -12, duration: 0.2, ease: "power2.in", stagger: 0.025 })
      .add(() => {
        // Swap the panels in the DOM right here (one attribute write each) instead of a flushSync
        // re-render inside the ticker. React renders `hidden={i !== shown}` with the same values
        // afterwards, so it never fights these writes; aria-selected/tabindex follow `selected`.
        const from = panelRefs.current[current];
        const to = panelRefs.current[next];
        if (from) from.hidden = true;
        if (to) to.hidden = false;
        shownRef.current = next;
        setShown(next);
        // Outgoing items are hidden now: park them at the start state for their next entrance
        // (cached transform, no clearProps → no re-parse on the next switch).
        gsap.set(outgoing, { ...PARKED });
        // Panels differ in height on small screens: keep later ScrollTriggers in place.
        if ((root.current?.offsetHeight ?? 0) !== heightBefore) ScrollTrigger.refresh();
      })
      // immediateRender (fromTo default) parks the still-hidden incoming items at the start state
      // (a no-op when they are already parked; needed before the idle setup has run).
      .fromTo(incoming, { ...PARKED }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out", stagger: 0.06 });
  });

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = tabs.length - 1;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight":
        next = selected === last ? 0 : selected + 1;
        break;
      case "ArrowLeft":
        next = selected === 0 ? last : selected - 1;
        break;
      case "ArrowDown":
        if (vertical) next = selected === last ? 0 : selected + 1;
        break;
      case "ArrowUp":
        if (vertical) next = selected === 0 ? last : selected - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
    }
    if (next === null) return;
    e.preventDefault();
    tabRefs.current[next]?.focus();
    if (next !== selected) activate(next);
  };

  return (
    <div
      ref={root}
      data-reveal
      className={`grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start lg:gap-10 ${className}`}
    >
      {/* ---------- tablist: pill segments on mobile, vertical cards on lg ---------- */}
      <div
        role="tablist"
        aria-labelledby={labelledBy}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        onKeyDown={onKeyDown}
        className="grid grid-cols-3 gap-1 rounded-full border border-sand/12 bg-white/[0.03] p-1 lg:sticky lg:top-28 lg:col-span-4 lg:flex lg:flex-col lg:gap-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
      >
        {tabs.map((tab, i) => {
          const isSelected = i === selected;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${idPrefix}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${idPrefix}-panel-${tab.id}`}
              aria-label={`${tab.name} ${tab.nameStrong}`}
              aria-describedby={`${idPrefix}-tabdesc-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => {
                if (!isSelected) activate(i);
              }}
              data-tab-btn
              className={`group relative flex min-h-11 min-w-0 items-center justify-center rounded-full px-2 text-[0.9375rem] font-bold transition-colors duration-300 lg:min-h-[7.25rem] lg:justify-start lg:rounded-[var(--radius-card)] lg:px-6 lg:py-5 lg:text-left lg:font-normal ${
                isSelected ? "text-white" : "text-sand/70 hover:text-sand"
              }`}
            >
              {/* Selected surface: solid cobalt pill (mobile) / card-cobalt (lg); fades, never re-paints a gradient.
                  The white ring is the non-colour cue: cobalt on the track alone is ~1.8:1 (WCAG 1.4.11 needs 3:1). */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-full bg-cobalt shadow-[0_8px_28px_-10px_rgb(0_0_210/0.9)] ring-1 ring-inset ring-white/60 transition-opacity duration-300 lg:hidden ${
                  isSelected ? "opacity-100" : "opacity-0"
                }`}
              />
              <span
                aria-hidden
                className={`card-cobalt pointer-events-none absolute inset-0 hidden transition-opacity duration-500 lg:block ${
                  isSelected ? "opacity-100" : "opacity-0"
                }`}
              />
              {/* Resting outline (lg) */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 hidden rounded-[var(--radius-card)] border border-sand/10 transition-[opacity,border-color] duration-300 group-hover:border-sand/25 lg:block ${
                  isSelected ? "opacity-0" : "opacity-100"
                }`}
              />
              {/* Accent bar (lg): scales in on the selected tab */}
              <span
                aria-hidden
                className={`pointer-events-none absolute left-0 top-1/2 hidden h-14 w-[3px] origin-center -translate-y-1/2 rounded-full bg-linear-to-b from-cyan to-sky transition-transform duration-500 ease-out-expo lg:block ${
                  isSelected ? "scale-y-100" : "scale-y-0"
                }`}
              />

              <span className="relative flex min-w-0 items-center gap-4">
                <span
                  aria-hidden
                  className={`hidden size-12 shrink-0 place-items-center rounded-2xl border transition-colors duration-300 lg:grid ${
                    isSelected
                      ? "border-white/25 bg-cobalt text-white"
                      : "border-sand/12 bg-white/[0.03] text-sky group-hover:border-sand/25"
                  }`}
                >
                  {tab.icon}
                </span>
                <span className="flex min-w-0 flex-col">
                  {/* The space sits between the spans (not inside the first): Chrome dropped it there. */}
                  <span className="truncate lg:text-[1.375rem] lg:leading-tight lg:tracking-[-0.01em]">
                    <span className="max-lg:sr-only">{tab.name}</span>{" "}
                    <strong className="font-bold">{tab.nameStrong}</strong>
                  </span>
                  <span
                    id={`${idPrefix}-tabdesc-${tab.id}`}
                    className={`mt-1.5 hidden text-sm leading-snug transition-colors duration-300 lg:block ${
                      isSelected ? "text-sand/85" : "text-sand/65"
                    }`}
                  >
                    {tab.tagline}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* ---------- panels (all server-rendered; inactive ones hidden) ---------- */}
      <div data-tab-stage className="min-w-0 lg:col-span-8">
        {panels.map((panel, i) => (
          <div
            key={tabs[i].id}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
            id={`${idPrefix}-panel-${tabs[i].id}`}
            role="tabpanel"
            aria-labelledby={`${idPrefix}-tab-${tabs[i].id}`}
            tabIndex={0}
            hidden={i !== shown}
            className="rounded-[var(--radius-panel)]"
          >
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
