"use client";

/**
 * 04 Use cases, "The Index" (SPEC §4.6). gsap-skills: gsap-react (useGSAP scope, matchMedia
 * context methods as contextSafe handlers), gsap-performance (transform only, no per-frame work,
 * idle setup, no ScrollTrigger).
 *
 * One DOM for every breakpoint, so every anchor id exists once and each figure sits with its text:
 *   root .uc (page-grid, data-active="n")
 *     region (role=region) → ol.uc-list → 5 × li.uc-row → article#id (h3 = kicker) + inline figure + PickToggle
 *                          → controls (counter, prev, next; below 1024 only)
 *     .uc-stage (aria-hidden, ≥1024 only) → sticky night Figure with 5 stacked screenshots + 5 captions
 *
 * ≥1024, the index:
 * - Scroll-spy: ONE IntersectionObserver on the articles with a thin line across the middle of the
 *   viewport as its root; the row on the line becomes active (data-active on the root). No
 *   ScrollTrigger, no React state. CSS (app/styles/s-usecases-band.css) dims the other rows to 0.72
 *   and swaps the figure (opacity, scale 1.03 → 1). focusin in a row also makes it active.
 * - Before hydration (and without JS) a deep link (#geo-tracker, or the alias #cms-intigration)
 *   shows its figure through :target + :has() CSS; until a row is active the first figure shows.
 * - Hover band (fine pointer): pointerenter/leave slide a night band with a sand duplicate of the
 *   kicker in from / out to the edge the pointer crossed (yPercent ±101, 0.45 s expo.out); the
 *   duplicate counter-moves, so it stays put while the band wipes over it. Reduced motion: the band
 *   just appears. Hover also sets the active row.
 *
 * <1024, the snap row:
 * - The list is a native scroll-snap row (85vw cards, 60vw on md) inside role="region".
 * - A counter ("2 / 5") from an IntersectionObserver with the scroller as root (threshold 0.6),
 *   and prev/next buttons (44 × 44, aria-controls) that scroll by one card (smooth only with motion).
 * - Fragment fix: a deep link to an item (or its alias) also scrolls the row to that card, on
 *   mount and on hashchange (Lenis and the browser only scroll vertically from script).
 * - Keyboard: focus inside a card snaps that card into view (the browser's own focus scroll can
 *   stop between snap points and be snapped back off the focused card).
 * - The scroller itself is focusable (tabIndex 0, below 1024 only) only when the cards hold no
 *   controls (picks off).
 *
 * Images: plain <img> with next/image's getImageProps() output, computed on the server (see ImgAttrs).
 */
import type { getImageProps } from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { useIdleGSAP, motionAllowed, MQ, EASE } from "@/lib/motion";
import Figure from "@/components/ui/Figure";
import Icon from "@/components/ui/Icon";
import PickToggle from "@/components/fx/PickToggle";
import { ui } from "@/lib/content";

/**
 * <img> attributes from next/image's getImageProps (srcset through the image optimizer, sizes,
 * quality, width/height, loading="lazy", decoding="async"), computed on the server in
 * components/sections/UseCases. A plain <img> here keeps the next/image client component out of
 * the page's JS.
 */
export type ImgAttrs = ReturnType<typeof getImageProps>["props"];

export type UseCaseItem = {
  id: string;
  kicker: string;
  title: string;
  body: string;
  /** Inline figure (<1024 cards): alt = the item's alt text, sizes "(max-width: 767px) 85vw, 60vw". */
  figure: ImgAttrs;
  /** Sticky stage copy (≥1024, aria-hidden): alt "", sizes "34vw". */
  shot: ImgAttrs;
  /** Optical centring [x, y] in % of the image box (transparent source canvases). */
  nudge?: readonly [number, number];
  /** Legacy anchor ids that land on this item (e.g. "cms-intigration"). */
  aliases?: readonly string[];
};

type Props = {
  items: readonly UseCaseItem[];
  /** Render the P2 "Add to my demo" toggles (SPEC §3.14). Without them the scroller is focusable. */
  picks?: boolean;
  className?: string;
};

const LIST_ID = "use-case-list";
/** Hover band: travel in % of its own height (fully outside the clipping box) and duration. */
const BAND_OFF = 101;
const BAND_DUR = 0.45;

/** Same padding on the kicker box and on its duplicate in the band, so the two lines coincide. */
const KBOX_PAD = "lg:pl-[0.15em] lg:pt-[0.1em] lg:pb-[0.2em]";

/** Index of the row the URL hash points to (its article or an alias inside it), else -1. */
function hashIndex(rows: HTMLElement[]): number {
  let id = window.location.hash.slice(1);
  if (!id) return -1;
  try {
    id = decodeURIComponent(id);
  } catch {
    /* malformed escape: use the raw hash */
  }
  const target = document.getElementById(id);
  return target ? rows.findIndex((row) => row.contains(target)) : -1;
}

/** The scroller's inline-start padding (= the page margin): card i snaps to offsetLeft − this. */
const startPad = (el: HTMLElement) => parseFloat(getComputedStyle(el).paddingLeft) || 0;

/** next/image's inline style plus the optical-centring nudge (a static translate, not animated). */
const imgStyle = (img: ImgAttrs, nudge?: readonly [number, number]): CSSProperties | undefined =>
  nudge ? { ...img.style, translate: `${nudge[0]}% ${nudge[1]}%` } : img.style;

export default function UseCaseIndex({ items, picks = true, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const prevBtn = useRef<HTMLButtonElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  /** The card the snap row shows (below 1024). A ref: the counter is written to the DOM directly. */
  const current = useRef(0);
  const count = items.length;

  /** Show card i in the counter and the buttons' disabled state (DOM writes, no re-render). */
  const mark = (i: number) => {
    current.current = i;
    const text = counter.current?.firstChild;
    if (text) text.nodeValue = ui.useCases.counter(i + 1, count);
    prevBtn.current?.setAttribute("aria-disabled", String(i <= 0));
    nextBtn.current?.setAttribute("aria-disabled", String(i >= count - 1));
  };

  const go = (dir: 1 | -1) => {
    const ol = list.current;
    if (!ol) return;
    const i = Math.min(count - 1, Math.max(0, current.current + dir));
    if (i === current.current) return;
    const card = ol.children[i] as HTMLElement | undefined;
    if (!card) return;
    mark(i);
    ol.scrollTo({ left: card.offsetLeft - startPad(ol), behavior: motionAllowed() ? "smooth" : "auto" });
  };

  // Active row (≥1024) / current card (<1024), the fragment fix and focusin. Plain observers: no
  // GSAP, no state; one observer at a time, swapped when the 1024 breakpoint is crossed.
  useEffect(() => {
    const el = root.current;
    const ol = list.current;
    if (!el || !ol) return;
    const rows = Array.from(ol.children) as HTMLElement[];
    const desktop = window.matchMedia(MQ.desktop);
    const visible = new Set<number>();
    let io: IntersectionObserver | null = null;

    const setActive = (i: number) => {
      const v = String(i + 1);
      if (el.dataset.active !== v) el.dataset.active = v;
    };

    const align = () => {
      if (desktop.matches) return;
      const i = hashIndex(rows);
      if (i < 0) return;
      ol.scrollLeft = rows[i].offsetLeft - startPad(ol);
      mark(i);
    };

    const setup = () => {
      io?.disconnect();
      visible.clear();
      if (desktop.matches) {
        // A ~1 % band across the middle of the viewport: the row crossing it is the active one.
        io = new IntersectionObserver(
          (entries) => {
            let hit = -1;
            for (const e of entries) if (e.isIntersecting) hit = rows.indexOf(e.target.parentElement as HTMLElement);
            if (hit >= 0) setActive(hit);
          },
          { rootMargin: "-50% 0px -49% 0px" },
        );
        rows.forEach((row) => {
          const article = row.querySelector("article");
          if (article) io!.observe(article);
        });
        // Without picks the scroller is only focusable where it scrolls (below 1024).
        if (!picks) ol.removeAttribute("tabindex");
      } else {
        io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              const i = rows.indexOf(e.target as HTMLElement);
              // Exactly the observer's threshold: a downward crossing reports a ratio just below it.
              if (e.intersectionRatio >= 0.6) visible.add(i);
              else visible.delete(i);
            }
            // At the end of the row the last card counts (on md two cards share the view).
            const atEnd = ol.scrollLeft > 0 && ol.scrollLeft + ol.clientWidth >= ol.scrollWidth - 2;
            if (atEnd) mark(count - 1);
            else if (visible.size) mark(Math.min(...visible));
          },
          { root: ol, threshold: 0.6 },
        );
        rows.forEach((row) => io!.observe(row));
        if (!picks) ol.setAttribute("tabindex", "0");
        align();
      }
    };

    // Focus in a row: ≥1024 it becomes the active row; below 1024 its card is snapped into view
    // (the browser's own focus scroll can land between snap points and be snapped back off-card).
    const onFocus = (e: FocusEvent) => {
      const row = e.target instanceof Element ? e.target.closest(".uc-row") : null;
      const i = row ? rows.indexOf(row as HTMLElement) : -1;
      if (i < 0) return;
      if (desktop.matches) {
        setActive(i);
        return;
      }
      const left = Math.min(rows[i].offsetLeft - startPad(ol), ol.scrollWidth - ol.clientWidth);
      if (Math.abs(ol.scrollLeft - left) > 1) ol.scrollLeft = left;
      mark(i);
    };

    setup();
    desktop.addEventListener("change", setup);
    window.addEventListener("hashchange", align);
    el.addEventListener("focusin", onFocus);
    return () => {
      io?.disconnect();
      desktop.removeEventListener("change", setup);
      window.removeEventListener("hashchange", align);
      el.removeEventListener("focusin", onFocus);
    };
    // mark only touches refs; count and picks are the only inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, picks]);

  // Hover band (≥1024, fine pointer), set up in an idle callback after hydration.
  useIdleGSAP(
    (_ctx, _contextSafe, gsap) => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(`${MQ.fine} and ${MQ.desktop}`, (context) => {
        const rows = gsap.utils.toArray<HTMLElement>(".uc-row", el);
        const parts = rows.map((row) => {
          const band = row.querySelector<HTMLElement>(".uc-band");
          const dup = band?.querySelector<HTMLElement>(".uc-dup") ?? null;
          return band && dup ? { band, dup } : null;
        });
        // Park every band below its box (y: 0 drops the px offset parsed from the CSS transform).
        parts.forEach((p) => {
          if (!p) return;
          gsap.set(p.band, { y: 0, yPercent: BAND_OFF });
          gsap.set(p.dup, { y: 0, yPercent: -BAND_OFF });
        });

        // Context method = contextSafe for matchMedia: its tweens revert with this breakpoint.
        const slide = context.add("slide", (i: number, show: boolean, side: number) => {
          const p = parts[i];
          if (!p) return;
          const to = show ? 0 : BAND_OFF * side;
          if (!motionAllowed()) {
            gsap.set(p.band, { yPercent: to, overwrite: true });
            gsap.set(p.dup, { yPercent: -to, overwrite: true });
            return;
          }
          // Fully parked outside: start from the edge the pointer came in through.
          if (show && Math.abs(Number(gsap.getProperty(p.band, "yPercent"))) >= BAND_OFF - 0.5) {
            gsap.set(p.band, { yPercent: BAND_OFF * side });
            gsap.set(p.dup, { yPercent: -BAND_OFF * side });
          }
          const vars = { duration: BAND_DUR, ease: EASE.out, overwrite: true } as const;
          gsap.to(p.band, { yPercent: to, ...vars });
          gsap.to(p.dup, { yPercent: -to, ...vars });
        }) as (i: number, show: boolean, side: number) => void;

        const off: (() => void)[] = [];
        rows.forEach((row, i) => {
          // −1: the pointer is in the top half of the row (enter from / leave through the top).
          const side = (e: PointerEvent) => {
            const r = row.getBoundingClientRect();
            return e.clientY < r.top + r.height / 2 ? -1 : 1;
          };
          const enter = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            el.dataset.active = String(i + 1);
            slide(i, true, side(e));
          };
          const leave = (e: PointerEvent) => {
            if (e.pointerType === "touch") return;
            slide(i, false, side(e));
          };
          row.addEventListener("pointerenter", enter);
          row.addEventListener("pointerleave", leave);
          off.push(() => {
            row.removeEventListener("pointerenter", enter);
            row.removeEventListener("pointerleave", leave);
          });
        });
        return () => off.forEach((fn) => fn());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`uc page-grid ${className}`}>
      <div role="region" aria-label={ui.useCases.region} className="col-span-full lg:col-span-7 lg:row-start-1">
        <ol
          ref={list}
          id={LIST_ID}
          tabIndex={picks ? undefined : 0}
          className="uc-list relative focus-visible:outline-offset-[-2px] max-lg:-mx-(--margin) max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:gap-4 max-lg:overflow-x-auto max-lg:overscroll-x-contain max-lg:scroll-px-(--margin) max-lg:px-(--margin) max-lg:[scrollbar-width:none]"
        >
          {items.map((item, i) => (
            <li
              key={item.id}
              data-cursor=""
              className="uc-row relative max-lg:w-[85vw] max-lg:shrink-0 max-lg:snap-start md:max-lg:w-[60vw] lg:min-h-[44svh]"
            >
              <span aria-hidden="true" data-inview="rule" className="absolute inset-x-0 top-0 hidden h-px bg-(--rule) lg:block" />
              {i === count - 1 ? (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-px bg-(--rule) lg:block" />
              ) : null}
              <article id={item.id} aria-labelledby={`${item.id}-title`} className="relative flex h-full flex-col lg:pb-16 lg:pt-6">
                {item.aliases?.map((alias) => (
                  <span key={alias} id={alias} aria-hidden="true" className="absolute inset-x-0 top-0 h-px" />
                ))}
                <div className="uc-text">
                  <span aria-hidden="true" className="fig block max-lg:mt-5">
                    4.{i + 1}
                  </span>
                  {/* overflow-hidden, not clip: same look, but axe treats only hidden as clipping and
                      otherwise reports the parked night band as the kicker's background. */}
                  <div className={`uc-kbox fs-index relative mt-3 max-lg:text-[2rem] lg:-ml-[0.15em] lg:overflow-hidden ${KBOX_PAD}`}>
                    <h3 id={`${item.id}-title`}>{item.kicker}</h3>
                    <span aria-hidden="true" className="uc-band absolute inset-0 overflow-clip bg-night">
                      <span className={`uc-dup absolute inset-0 block text-balance text-sand ${KBOX_PAD}`}>{item.kicker}</span>
                    </span>
                  </div>
                  <p className="uc-title mt-4 max-w-[34ch] text-[1.125rem] font-semibold leading-snug lg:mt-6">{item.title}</p>
                  <p className="uc-body mt-2 max-w-[48ch] text-pretty text-(--fg-2)">{item.body}</p>
                </div>
                {/* Below 1024 the card starts with its figure (order-first); ≥1024 the sticky stage shows it. */}
                <Figure
                  className="max-lg:order-first lg:hidden"
                  plateClassName="aspect-[16/11] overflow-clip"
                  cropClassName="hidden"
                  cursor={false}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-[8%]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output (see ImgAttrs) */}
                    <img
                      {...item.figure}
                      alt={item.figure.alt}
                      className="h-auto max-h-full w-auto max-w-full"
                      style={imgStyle(item.figure, item.nudge)}
                    />
                  </div>
                </Figure>
                {picks ? (
                  <PickToggle
                    id={item.id}
                    name={item.kicker}
                    describedBy={`${item.id}-title`}
                    className="uc-pick mt-6"
                  />
                ) : null}
              </article>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex items-center justify-between gap-4 lg:hidden">
          <span ref={counter} aria-live="polite" aria-atomic="true" className="fig">
            {ui.useCases.counter(1, count)}
          </span>
          <div className="flex gap-2">
            <button
              ref={prevBtn}
              type="button"
              aria-controls={LIST_ID}
              aria-label={ui.useCases.prev}
              aria-disabled="true"
              onClick={() => go(-1)}
              className="grid size-11 place-items-center border border-(--ui-border) text-(--fg) hover:border-(--fg) aria-disabled:border-(--rule) aria-disabled:[&>svg]:opacity-40"
            >
              <Icon name="arrow" className="size-5 rotate-180" />
            </button>
            <button
              ref={nextBtn}
              type="button"
              aria-controls={LIST_ID}
              aria-label={ui.useCases.next}
              aria-disabled={count < 2 ? "true" : "false"}
              onClick={() => go(1)}
              className="grid size-11 place-items-center border border-(--ui-border) text-(--fg) hover:border-(--fg) aria-disabled:border-(--rule) aria-disabled:[&>svg]:opacity-40"
            >
              <Icon name="arrow" className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ≥1024: the sticky figure stack (decorative copy of the inline figures; their alt texts carry the meaning). */}
      <div aria-hidden="true" className="uc-stage relative hidden lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:block">
        <div className="sticky top-[calc(var(--header-h)+32px)]">
          <Figure decorative plateClassName="h-[calc(64svh-2rem)] overflow-clip">
            {items.map((item) => (
              <div key={item.id} className="uc-shot absolute inset-0 flex items-center justify-center p-[10%]">
                {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output (see ImgAttrs) */}
                <img
                  {...item.shot}
                  alt=""
                  className="h-auto max-h-full w-auto max-w-full"
                  style={imgStyle(item.shot, item.nudge)}
                />
              </div>
            ))}
          </Figure>
          <p className="mt-4 grid">
            {items.map((item, i) => (
              <span key={item.id} className="uc-cap fig [grid-area:1/1]">
                {ui.figure} 4.{i + 1}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}
