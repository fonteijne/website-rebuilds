"use client";

/**
 * ProductTabs (02 Platform, SPEC §4.4): WAI-ARIA tabs ("tabs with automatic activation") for
 * Chat / Apps / Connect. Adapted from site 1 (iobonzai/components/fx/ProductTabs.tsx).
 *
 * Kept from site 1:
 *  - Panel CONTENT is rendered by the server (Platform.tsx) and passed in as `panels`, so the copy,
 *    icons and figures never ship as client JS. This component only owns the tablist, the tabpanel
 *    wrappers and the selection state. React bails out of the panel subtrees on a switch (same
 *    element references), so a switch re-renders three buttons and three wrappers.
 *  - All panels are in the server HTML. Changed: the server does not park inactive panels with
 *    `hidden` (without JS they would be unreachable, SPEC §7 "No-JS: all content visible"). They
 *    carry [data-inactive], which hides them only under :root.js (set before first paint, so no
 *    shift at hydration; s-platform-how.css). Once hydrated, `hidden` parks them as before, which
 *    also keeps them out of the accessibility tree.
 *  - Roving tabindex, automatic activation, no auto-advance (WCAG 2.2.2).
 *  - Accessible name = the visible tab text ("Bonzai Chat"; the "2.1" index is aria-hidden), and
 *    each tabpanel is labelled by its tab.
 *
 * Changed:
 *  - The tablist is horizontal at every width (aria-orientation="horizontal", Left/Right/Home/End;
 *    no vertical lg column, no Up/Down).
 *  - No GSAP and no idle setup at all. The switch is one state update in the click/keydown frame
 *    (aria-selected, tabindex, the indicator's --i, the panels' `hidden`); everything that moves is
 *    CSS on the compositor (app/styles/s-platform-how.css):
 *      - the indicator: translateX(calc(var(--i) * (100% + gap))), 0.5 s --ease-out-expo;
 *      - the incoming panel's [data-tab-item] (≤ 6) rise y 24 → 0 with opacity, stagger 60 ms,
 *        0.6 s, and the light sweep crosses its figure (transform only). Both are keyframes that
 *        start by themselves when the panel goes from display:none to displayed, so nothing has to
 *        be restarted, read or measured. They are armed by [data-switched] after the first switch
 *        (no animation on page load) and gated on motion; reduced motion / the site toggle: an
 *        instant swap.
 *  - The one-shot entrance uses the site's InViewRoot vocabulary (data-inview="rise") instead of an
 *    idle GSAP setup + observer.
 *  - No ScrollTrigger refresh here: a panel of another height changes the page height, and
 *    SmoothScroll's ResizeObserver on <body> already runs one debounced idle refresh (only when
 *    ScrollTrigger has been loaded), and Lenis re-measures itself.
 */
import { useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const noop = () => () => {};
/** false in the server render and during hydration, true after it (one re-render, no effect). */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

export type ProductTab = {
  id: string;
  /** Presentational index ("2.1"), aria-hidden, shown ≥1024. */
  index: string;
  /** "Bonzai": steel; a mono label above the strong name below 1024. */
  name: string;
  /** "Chat": the strong part of the name. */
  nameStrong: string;
};

type Props = {
  tabs: readonly ProductTab[];
  /** Server-rendered panel contents, same order as `tabs`. Children marked [data-tab-item] rise on a switch. */
  panels: readonly ReactNode[];
  /** Prefix for the tab/panel ids (`${idPrefix}-tab-chat`, `${idPrefix}-panel-chat`). */
  idPrefix: string;
  /** Id of the visible heading that names the tablist. */
  labelledBy: string;
  className?: string;
};

export default function ProductTabs({ tabs, panels, idPrefix, labelledBy, className = "" }: Props) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [selected, setSelected] = useState(0);
  /** Set by the first switch: arms the CSS switch animation (none on page load). */
  const [switched, setSwitched] = useState(false);
  const hydrated = useHydrated();

  const activate = (next: number) => {
    if (next === selected) return;
    setSelected(next);
    setSwitched(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const last = tabs.length - 1;
    let next: number | null = null;
    switch (e.key) {
      case "ArrowRight":
        next = selected === last ? 0 : selected + 1;
        break;
      case "ArrowLeft":
        next = selected === 0 ? last : selected - 1;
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
    activate(next);
  };

  const tabId = (id: string) => `${idPrefix}-tab-${id}`;
  const panelId = (id: string) => `${idPrefix}-panel-${id}`;

  return (
    <div className={`product-tabs ${className}`} data-switched={switched ? "" : undefined}>
      {/* ---------- tablist: 48 px segments below 1024, three 4-column index tabs from 1024 ---------- */}
      <div data-inview="rise" className="relative [--tab-gap:0px] lg:[--tab-gap:var(--gutter)]">
        <div
          role="tablist"
          aria-labelledby={labelledBy}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          className="grid grid-cols-3 border-y border-(--rule) lg:gap-x-(--tab-gap)"
        >
          {tabs.map((tab, i) => {
            const isSelected = i === selected;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={tabId(tab.id)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId(tab.id)}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => activate(i)}
                className={`group relative flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center px-2 py-1.5 text-center max-lg:focus-visible:outline-offset-[-3px] lg:items-start lg:justify-start lg:px-0 lg:pt-6 lg:pb-8 lg:text-left ${
                  i > 0 ? "max-lg:border-l max-lg:border-(--rule)" : ""
                }`}
              >
                <span aria-hidden="true" className={`fig mb-5 hidden lg:block ${isSelected ? "text-sky" : ""}`}>
                  {tab.index}
                </span>
                {/* The space sits between the spans (not inside one): it keeps "Bonzai Chat" as the name. */}
                <span className="block min-w-0">
                  <span className="block whitespace-nowrap font-mono text-[0.6875rem] uppercase leading-4 tracking-[0.06em] text-steel lg:whitespace-normal lg:font-sans lg:text-(length:--fs-index) lg:font-light lg:normal-case lg:leading-none lg:tracking-[-0.035em]">
                    {tab.name}
                  </span>{" "}
                  <span
                    className={`block text-[0.9375rem] font-semibold leading-5 lg:mt-1 lg:text-(length:--fs-index) lg:font-light lg:leading-none lg:tracking-[-0.035em] ${
                      isSelected ? "text-sand" : "text-steel group-hover:text-sand group-focus-visible:text-sand"
                    }`}
                  >
                    {tab.nameStrong}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {/* Indicator: 2px sky, one tab wide, CSS only (transform). Under reduced motion it jumps. */}
        <span
          aria-hidden="true"
          style={{ "--i": selected } as CSSProperties}
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-[calc((100%_-_2_*_var(--tab-gap))/3)] translate-x-[calc(var(--i)_*_(100%_+_var(--tab-gap)))] bg-sky transition-[translate] duration-500 ease-out-expo"
        />
      </div>

      {/* ---------- panels (all server-rendered; inactive ones parked: CSS under :root.js, then `hidden`) ---------- */}
      <div data-inview="rise" style={{ "--i": 1 } as CSSProperties} className="mt-10 lg:mt-16">
        {panels.map((panel, i) => (
          <div
            key={tabs[i].id}
            id={panelId(tabs[i].id)}
            role="tabpanel"
            aria-labelledby={tabId(tabs[i].id)}
            tabIndex={0}
            data-inactive={i !== selected ? "" : undefined}
            hidden={hydrated && i !== selected}
          >
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
