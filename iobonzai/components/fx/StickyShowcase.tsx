"use client";

/**
 * Scroll-driven use-case showcase (gsap-skills: gsap-react, gsap-scrolltrigger, gsap-performance).
 *
 * One DOM for every breakpoint, so each screenshot sits next to its own text for screen readers
 * and every anchor id exists exactly once:
 *   root (grid on lg) → [desktop frame chrome + rail] + per item: <figure data-shot> + <article data-block>
 *
 * Desktop (lg+): two columns. The articles fill column 1 (one ~62vh row each); all figures and the
 * decorative frame share column 2 (rows 1 → last) and are `position: sticky` with the same top, so
 * they overlap exactly inside one frame. One ScrollTrigger per article (top 55% → bottom 55%,
 * onToggle) picks the active index; that index is written to data attributes and applied with GSAP
 * tweens (no React state, nothing per frame):
 *   - inactive text blocks dim to 0.75 opacity (still ≥ 4.5:1), the active one goes to 1;
 *   - screenshots cross-fade (incoming 1.03 → 1 scale);
 *   - the rail's fill scales to the active step (transform only).
 *   Reduced motion: no dimming, instant swaps, no entrance.
 *   Deep link into the showcase (#use-cases, #geo-tracker, …): no entrance, and the first state
 *   is applied instantly, so the section that is already on screen doesn't blink.
 *
 * Below lg: no sticky, no scroll-linked state. Stacked cards (frame with screenshot, then text);
 * figures and texts fade up once via ScrollTrigger.batch (opacity + y only, so nothing leaves the
 * accessibility tree). Reduced motion or a deep link: static.
 *
 * Before hydration ([data-reveal] on the root, see globals.css) the showcase is hidden. Without JS,
 * desktop CSS shows only the first screenshot in the frame (or, for a deep link to an item, that
 * item's screenshot: [data-showcase] rules in globals.css) and all text at full opacity.
 * A deep link that arrives by client navigation (no :target) un-hides the root synchronously at
 * mount instead of waiting for the idle setup (isDeepTarget), and at desktop shows the targeted
 * item's screenshot right away.
 *
 * Nudged screenshots (optical centring) are clipped by their own box, so the translated
 * transparent canvas can never widen the page (it did at 420–720px).
 */
import { Fragment, useRef, type CSSProperties } from "react";
import Image, { type StaticImageData } from "next/image";
import { gsap, ScrollTrigger, useGSAP, useIdleGSAP, MQ, isDeepTarget } from "@/lib/gsap";
import { brand } from "@/components/ui/BrandText";

export type ShowcaseItem = {
  id: string;
  kicker: string;
  title: string;
  body: string;
  image: StaticImageData;
  alt: string;
  /** Max rendered width in CSS px, so small source images are never upscaled. */
  maxWidth?: number;
  /**
   * Optical centring: [x, y] translate in % of the image box, for sources whose visible
   * content is off-centre inside a transparent canvas.
   */
  nudge?: readonly [number, number];
  /** Extra (legacy) anchor ids that should land on this item. */
  aliases?: readonly string[];
};

type Props = {
  items: readonly ShowcaseItem[];
  className?: string;
};

/**
 * Opacity of the text blocks that are not active (desktop, motion allowed). Readable text, so it
 * must keep ≥ 4.5:1: sand/75 body copy on night is ~5.5:1 at 0.75 (0.3 gave 1.7:1; 0.65 is too low).
 */
const DIM = 0.75;
const pad = (n: number) => String(n).padStart(2, "0");

/** `sizes` per image: uncapped screenshots follow the frame; capped ones never exceed their cap. */
const sizesFor = (cap?: number) =>
  cap
    ? `(max-width: ${cap + 80}px) calc(100vw - 5rem), ${cap}px`
    : "(min-width: 1344px) 32rem, (min-width: 1024px) 36vw, (min-width: 768px) 36rem, calc(100vw - 5rem)";

/**
 * Extra anchor offset below lg: the id sits on the text, so the offset clears the 16:11 screenshot
 * above it (frame width × 11/16 + gap). The fixed header is already cleared by html's
 * scroll-padding-top (globals.css); adding it here too would land anchors 88px low.
 */
const SCROLL_MARGIN =
  "scroll-mt-[calc((100vw_-_2.5rem)_*_0.6875_+_1.5rem)] " +
  "md:scroll-mt-[calc(min(42rem,_100vw_-_5rem)_*_0.6875_+_2rem)] lg:scroll-mt-0";

/** Sticky placement shared by the desktop frame and every screenshot, so they overlap exactly. */
const STICKY = "lg:sticky lg:top-[max(6.5rem,50vh_-_13.5rem)] lg:self-start lg:col-start-2 lg:[grid-row:1/-1]";

/** Night card with an inset stage: soft cobalt/ink radial light, faint grid, subtle border. */
function FrameChrome({ className = "", panel = false }: { className?: string; panel?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`card-night pointer-events-none absolute inset-0 ${
        panel ? "rounded-[var(--radius-panel)]" : "rounded-[var(--radius-card)]"
      } ${className}`}
    >
      <div
        className={`absolute inset-2 overflow-hidden border border-white/[0.06] sm:inset-3 ${
          panel ? "rounded-[calc(var(--radius-panel)-0.75rem)]" : "rounded-[calc(var(--radius-card)-0.5rem)]"
        }`}
        style={{
          background:
            "radial-gradient(62% 58% at 50% 54%, rgb(0 0 210 / 0.34), rgb(0 0 113 / 0.14) 55%, transparent 82%), linear-gradient(165deg, #0d0d22 0%, #06060f 100%)",
        }}
      >
        <div className="bg-grid absolute inset-0 opacity-60" />
        <div className="hairline absolute inset-x-[12%] top-0 opacity-70" />
      </div>
    </div>
  );
}

/** Index of the item the URL hash points to (its article, or an alias inside it), else -1. */
function hashedIndex(blocks: HTMLElement[]): number {
  let id = window.location.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch {
    /* malformed escape: use the raw hash */
  }
  const t = (id && document.getElementById(id)) || document.querySelector(":target");
  return t ? blocks.findIndex((b) => b === t || b.contains(t)) : -1;
}

export default function StickyShowcase({ items, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const count = items.length;
  /** The deep-link screenshot swap below, undone when the idle setup takes over. */
  const early = useRef<gsap.core.Tween | null>(null);

  // Deep link after a client navigation (pushState sets no :target, so the CSS shortcut misses
  // it): show the root at once, and at desktop the targeted item's screenshot in the frame (not the
  // first one until the idle setup runs). The idle setup below skips the entrance for the same reason.
  useGSAP(
    () => {
      const el = root.current;
      if (!el || !isDeepTarget(el)) return;
      gsap.set(el, { autoAlpha: 1 });
      if (!window.matchMedia(MQ.desktop).matches) return;
      const index = hashedIndex(Array.from(el.querySelectorAll<HTMLElement>("[data-block]")));
      if (index >= 0) early.current = gsap.set(el.querySelectorAll("[data-shot]"), { opacity: (i: number) => (i === index ? 1 : 0) });
    },
    { scope: root },
  );

  useIdleGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // Drop the early swap's inline opacities first: the matchMedia setup below sets its own, and a
      // later switch to the stacked layout (below lg) must not revert to hidden screenshots.
      early.current?.revert();
      early.current = null;
      const blocks = Array.from(el.querySelectorAll<HTMLElement>("[data-block]"));
      const shots = Array.from(el.querySelectorAll<HTMLElement>("[data-shot]"));
      const steps = Array.from(el.querySelectorAll<HTMLElement>("[data-step]"));
      const decor = el.querySelector<HTMLElement>("[data-decor]");
      const fill = el.querySelector<HTMLElement>("[data-rail-fill]");
      const last = Math.max(1, count - 1);

      /** Data attributes carry the state (CSS hooks + debugging); GSAP does the motion. */
      const writeState = (index: number) => {
        el.dataset.activeIndex = String(index);
        blocks.forEach((b, i) => (b.dataset.state = i === index ? "active" : "inactive"));
        steps.forEach((s, i) => (s.dataset.state = i === index ? "active" : i < index ? "done" : "todo"));
      };

      const mm = gsap.matchMedia();
      // `motion` per project convention (desktop/mobile already guarantee one matching condition).
      const queries = { motion: MQ.motion, desktop: MQ.desktop, mobile: "(max-width: 1023.98px)", reduce: MQ.reduce, small: MQ.small };
      mm.add(queries, (ctx) => {
        const { desktop, reduce, small } = ctx.conditions as Record<"desktop" | "reduce" | "small", boolean>;
        gsap.set(el, { autoAlpha: 1 });
        // Deep link to the section or to an item's own id (#geo-tracker): the showcase is already
        // on screen (globals.css shows :target content before hydration; after a client
        // navigation the sync effect above does), so no entrance.
        const targeted = isDeepTarget(el);

        if (!desktop) {
          // ---- Stacked cards: one-time fade-up, batched (figure, then its text). ----
          if (reduce || targeted) return;
          const items = Array.from(el.querySelectorAll<HTMLElement>("[data-shot], [data-block]"));
          gsap.set(items, { opacity: 0, y: small ? 20 : 32 });
          ScrollTrigger.batch(items, {
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, { opacity: 1, y: 0, duration: small ? 0.75 : 0.95, stagger: 0.1, overwrite: true }),
          });
          return;
        }

        // ---- Desktop: sticky frame driven by the text blocks. ----
        // Motion: nothing is active until the first block reaches the trigger line, so the first
        // screenshot fades in as its text lights up. Reduced motion: item 1 is shown right away.
        // Deep link: item 1 (or the block already on the trigger line) is set without tweens while
        // the triggers are created, so the frame on screen doesn't empty and fade back in.
        let instant = reduce || targeted;
        let current = -1;
        writeState(current);
        gsap.set(blocks, { opacity: reduce ? 1 : DIM });
        gsap.set(shots, { opacity: 0, scale: reduce ? 1 : 1.03, transformOrigin: "50% 50%" });
        if (fill) gsap.set(fill, { scaleY: 0, transformOrigin: "50% 0%" });

        const activate = (index: number) => {
          if (index === current) return;
          const prev = current;
          current = index;
          writeState(index);

          if (instant) {
            if (!reduce) gsap.set(blocks, { opacity: (i: number) => (i === index ? 1 : DIM) });
            gsap.set(shots, { opacity: 0 });
            gsap.set(shots[index], { opacity: 1, scale: 1 });
            if (fill) gsap.set(fill, { scaleY: index / last });
            return;
          }

          if (prev >= 0) {
            gsap.to(blocks[prev], { opacity: DIM, duration: 0.5, ease: "power2.out", overwrite: "auto" });
            // Outgoing: fade, then park at 1.03 for its next entrance (skipped if re-activated mid-fade).
            gsap.to(shots[prev], {
              opacity: 0,
              duration: 0.45,
              ease: "power2.out",
              overwrite: "auto",
              onComplete: () => {
                gsap.set(shots[prev], { scale: 1.03 });
              },
            });
          }
          gsap.to(blocks[index], { opacity: 1, duration: 0.6, ease: "power2.out", overwrite: "auto" });
          gsap.to(shots[index], { opacity: 1, scale: 1, duration: 0.85, ease: "expo.out", overwrite: "auto" });
          if (fill) gsap.to(fill, { scaleY: index / last, duration: 0.7, ease: "power3.inOut", overwrite: "auto" });
        };

        if (instant) activate(0);

        // Calm entrance for the empty frame (decorative layer only, opacity only).
        if (!instant && decor) {
          gsap.from(decor, {
            opacity: 0,
            duration: 1.1,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        }

        // One trigger per text block, top to bottom; exactly one is active inside the list.
        blocks.forEach((block, i) => {
          ScrollTrigger.create({
            trigger: block,
            start: "top 55%",
            end: "bottom 55%",
            onToggle: (self) => {
              if (self.isActive) activate(i);
            },
          });
        });
        // A trigger that is already active calls onToggle synchronously in create(), so the deep-link
        // state is complete here; from now on the showcase animates like on any other visit.
        instant = reduce;

        return () => {
          delete el.dataset.activeIndex;
          blocks.forEach((b) => delete b.dataset.state);
          steps.forEach((s) => delete s.dataset.state);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      data-reveal
      data-showcase
      className={`relative lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[repeat(var(--rows),auto)] lg:gap-x-20 xl:gap-x-28 ${className}`}
      style={{ "--rows": count } as CSSProperties}
    >
      {/* Desktop frame: chrome, glow and the progress rail (decorative; the screenshots sit on top). */}
      <div data-decor aria-hidden="true" className={`pointer-events-none relative z-0 hidden aspect-[16/11] w-full lg:block ${STICKY}`}>
        <div className="glow-cobalt absolute -inset-x-[6%] -inset-y-[18%] -z-10 opacity-45" />
        <FrameChrome panel />

        {/* Progress rail, in the column gap left of the frame. */}
        <div className="absolute -left-10 top-1/2 h-[62%] w-px -translate-y-1/2 bg-sand/15 xl:-left-14">
          <div
            data-rail-fill
            className="absolute inset-0 origin-top bg-linear-to-b from-cyan to-sky"
            style={{ transform: "scaleY(0)" }}
          />
          {items.map((item, i) => (
            <span
              key={item.id}
              data-step
              data-state="todo"
              className="group/step absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2"
              style={{ top: `${(i / Math.max(1, count - 1)) * 100}%` }}
            >
              <span className="absolute -inset-1.5 scale-50 rounded-full bg-cyan/15 opacity-0 transition-[opacity,scale] duration-500 ease-[var(--ease-out-expo)] group-data-[state=active]/step:scale-100 group-data-[state=active]/step:opacity-100" />
              <span className="absolute inset-0 rounded-full border border-sand/30 bg-night transition-colors duration-500 group-data-[state=active]/step:border-cyan group-data-[state=active]/step:bg-cyan group-data-[state=done]/step:border-sky group-data-[state=done]/step:bg-sky" />
            </span>
          ))}
        </div>
      </div>

      {items.map((item, i) => (
        <Fragment key={item.id}>
          <figure
            data-shot
            className={`relative z-10 aspect-[16/11] w-full md:max-w-2xl lg:max-w-none ${
              i > 0 ? "mt-16 sm:mt-20 lg:mt-0 lg:opacity-0" : ""
            } ${STICKY}`}
          >
            <FrameChrome className="lg:hidden" />
            {/* overflow-hidden: the nudge translates the image box past this padding; only its
                transparent canvas leaves the box, and it must not widen the page (420–720px). */}
            <div className="absolute inset-2 flex items-center justify-center overflow-hidden p-5 sm:inset-3 sm:p-9 lg:p-10 xl:p-12">
              <Image
                src={item.image}
                alt={item.alt}
                sizes={sizesFor(item.maxWidth)}
                placeholder="blur"
                quality={75}
                className="h-auto max-h-full w-full min-w-0"
                style={{
                  objectFit: "contain",
                  maxWidth: item.maxWidth ? `min(100%, ${item.maxWidth}px)` : "100%",
                  translate: item.nudge ? `${item.nudge[0]}% ${item.nudge[1]}%` : undefined,
                }}
              />
            </div>
          </figure>

          <article
            id={item.id}
            data-block
            aria-labelledby={`${item.id}-title`}
            className={`relative mt-6 md:mt-8 md:max-w-xl lg:col-start-1 lg:mt-0 lg:flex lg:min-h-[62vh] lg:max-w-[30rem] lg:flex-col lg:justify-center lg:py-10 lg:[grid-row:var(--row)] ${SCROLL_MARGIN}`}
            style={{ "--row": i + 1 } as CSSProperties}
          >
            {item.aliases?.map((alias) => (
              <span key={alias} id={alias} aria-hidden="true" className={`absolute inset-x-0 top-0 h-px ${SCROLL_MARGIN}`} />
            ))}
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold uppercase leading-none tracking-[0.16em]">
              {/* sand/70 (not /60): stays ≥ 4.5:1 when the block is dimmed (DIM). */}
              <span aria-hidden="true" className="tabular-nums text-sky">
                {pad(i + 1)} <span className="text-sand/70">/ {pad(count)}</span>
              </span>
              {/* Below 400px counter + divider + a long kicker don't fit on one line: without the
                  divider they fit from 360, and at 320 the kicker wraps under the counter instead
                  of leaving the divider dangling at the end of the first line. */}
              <span aria-hidden="true" className="h-px w-8 bg-linear-to-r from-sand/40 to-sand/0 max-[399px]:hidden" />
              <span className="text-sand/85">{brand(item.kicker)}</span>
            </p>
            <h3 id={`${item.id}-title`} className="text-h3 text-gradient mt-4 text-balance sm:mt-5">
              {item.title}
            </h3>
            <p className="mt-4 text-pretty text-sand/75 sm:mt-5 lg:text-[1.0625rem]">{item.body}</p>
          </article>
        </Fragment>
      ))}
    </div>
  );
}
