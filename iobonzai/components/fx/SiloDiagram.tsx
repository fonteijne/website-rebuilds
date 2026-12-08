"use client";

/**
 * SiloDiagram: the signature before/after visual of the Problem section,
 * "From AI silos to one AI layer" (gsap-skills: gsap-react, gsap-timeline, gsap-performance).
 *
 * One paused timeline runs from BEFORE (silo chips scattered, tilted and dimmed, each with a
 * warning dot and a dashed line to nowhere, plus the "before" labels) to AFTER (the chips settle
 * into a ring around the glowing iO Bonzai hub, solid connectors draw in and the outcome points
 * appear with check marks).
 *
 * - The server HTML is the AFTER state: without JS and with reduced motion it is the finished picture.
 * - Driver (all widths): play once (~2 s) when the stage's top passes 65% of the viewport. The
 *   desktop scroll scrub is gone: re-rendering ~60 elements on every scroll tick made #problem the
 *   jankiest part of the page (47% long frames at 4x CPU), so per CLAUDE.md it was simplified.
 *   If the stage is scrolled past while it plays, the playhead tween just finishes off-screen. If it
 *   is already above the viewport when the timeline is built (a page opened below the diagram), it
 *   jumps to the finished picture once, in that IntersectionObserver task, with no play trigger.
 *   The segmented toggle tweens the playhead with tl.tweenTo(); its first use stops the scroll
 *   driver for the rest of the session, so the user stays in control.
 * - Reduced motion or a deep link into the section (isDeepTarget at mount, also after a client
 *   navigation): nothing is built on scroll. The stage shows the server picture (AFTER); the
 *   timeline is built only when the toggle is used (reduced motion: the toggle jumps, progress 0/1).
 * - Lazy, off the scroll path (gsap-performance): an IntersectionObserver 2.5 viewports ahead
 *   schedules the build in an idle callback (onIdle, 500 ms timeout); a second one 20% below the
 *   viewport builds synchronously for fast flings. Whichever runs first cancels the other.
 * - Cheap build (~25 ms at 4x CPU on a phone, was ~90; desktop ~170): nothing is measured.
 *   Transforms are parsed for all targets first (the only layout-dependent reads). The BEFORE state
 *   is written by a few grouped sets, so GSAP reads and writes per group instead of per element
 *   (each read after a write forced a style recalc); the tweens are plain .to() from that state.
 *   (fromTo with immediateRender:false was no option: rewinding to BEFORE, as the toggle does,
 *   reverts tweens that start after 0 to their pre-tween values, i.e. AFTER.)
 *   Connectors grow from the hub by tweening the line end (x2/y2, in the viewBox units of the
 *   stretched SVG): identical to a dash reveal (the gradient is in user space) and resize-proof,
 *   without measuring line lengths. (pathLength does not normalise dashes of non-scaling strokes in
 *   Chromium, so no dash there.) Check marks get pathLength="1" and a dashoffset tween in 0..1
 *   units (no DrawSVG getBBox).
 * - Positions are % of the stage. Each chip sits in a full-stage "track" layer that moves with
 *   xPercent/yPercent, i.e. percent of the stage, and tilts/scales/fades around the chip's centre
 *   (transform-origin = the chip's AFTER position): one layer per silo while it moves, resize-safe,
 *   no measuring, transform only. Elements GSAP transforms never carry Tailwind translate/rotate
 *   classes (GSAP would bake those into px); centring lives on a separate positioner element.
 * - Only transform, opacity, the connector ends and the check-mark dashes animate. Fewer layers
 *   during the play: small items that fade and shift (labels, outcome points) stay 2D (force3D:
 *   false), the chip halos only fade (no scale). React state changes only when the playhead
 *   crosses 50% (aria-pressed + legend), never per frame.
 * - The stage is aria-hidden; the before/after meaning is in the visible lists next to it.
 */
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { brand } from "@/components/ui/BrandText";
import { gsap, useGSAP, useIdleGSAP, MQ, isDeepTarget, onIdle, prefersReducedMotion } from "@/lib/gsap";

type Pt = readonly [x: number, y: number];
type Slot = { before: Pt; after: Pt; tilt: number };
type Layout = { hub: Pt; slots: readonly Slot[] };

/** Below md (phones, small tablets): tall stage, hub in the middle, chips in a hexagon around it. */
const COMPACT: Layout = {
  hub: [50, 50],
  slots: [
    { before: [30, 9], after: [26, 28], tilt: -7 },
    { before: [73, 21], after: [50, 9], tilt: 6 },
    { before: [34, 40], after: [74, 28], tilt: -4 },
    { before: [71, 55], after: [26, 72], tilt: 8 },
    { before: [27, 71], after: [74, 72], tilt: 5 },
    { before: [66, 88], after: [50, 91], tilt: -6 },
  ],
};

/** md and up: wide stage, chips in a ring left and right of the hub, outcome points along the bottom. */
const WIDE: Layout = {
  hub: [50, 46],
  slots: [
    { before: [30, 14], after: [21, 20], tilt: -7 },
    { before: [72, 28], after: [79, 20], tilt: 5 },
    { before: [44, 52], after: [15, 46], tilt: -4 },
    { before: [86, 64], after: [85, 46], tilt: 9 },
    { before: [16, 80], after: [21, 72], tilt: 6 },
    { before: [64, 86], after: [79, 72], tilt: -6 },
  ],
};

/** "Before" warning labels (md and up only; on phones the legend carries them). */
const LABELS: readonly Pt[] = [
  [14, 42],
  [52, 16],
  [36, 70],
  [86, 88],
];

/** Same breakpoint as Tailwind `md`, where the WIDE positions take over. */
const WIDE_MQ = "(min-width: 768px)";

const pct = (n: number) => `${n}%`;
/** CSS variables for the positioner: compact position, plus the wide one from md. */
const place = (compact: Pt, wide: Pt) =>
  ({ "--cx": pct(compact[0]), "--cy": pct(compact[1]), "--wx": pct(wide[0]), "--wy": pct(wide[1]) }) as CSSProperties;
const POSITIONER = "absolute left-(--cx) top-(--cy) -translate-x-1/2 -translate-y-1/2 md:left-(--wx) md:top-(--wy)";

/** Dashed "lines to nowhere", one direction per chip (static rotation; only opacity animates). */
const TAILS = [
  "right-full mr-2 origin-right rotate-[16deg] [mask-image:linear-gradient(to_left,#000,transparent)]",
  "left-full ml-2 origin-left -rotate-[18deg] [mask-image:linear-gradient(to_right,#000,transparent)]",
  "left-full ml-2 origin-left rotate-[22deg] [mask-image:linear-gradient(to_right,#000,transparent)]",
  "right-full mr-2 origin-right -rotate-[14deg] [mask-image:linear-gradient(to_left,#000,transparent)]",
  "left-full ml-2 origin-left -rotate-[24deg] [mask-image:linear-gradient(to_right,#000,transparent)]",
  "right-full mr-2 origin-right rotate-[12deg] [mask-image:linear-gradient(to_left,#000,transparent)]",
];

/** Opaque chip surface with the brand gradient hairline (same trick as `.card`), so lines never show through. */
const CHIP_SURFACE: CSSProperties = {
  background:
    "linear-gradient(160deg, var(--color-ink), var(--color-ink-2)) padding-box, linear-gradient(135deg, rgb(235 232 227 / 0.32), rgb(235 232 227 / 0.06) 60%, rgb(174 206 248 / 0.24)) border-box",
};

/** Resting (AFTER) opacities that differ from 1; the timeline tweens back to these values. */
const HALO_OPACITY = 0.55;
const HUB_GLOW_OPACITY = 0.85;

type Props = {
  /** Id for the h3; also labels the toggle group. */
  titleId: string;
  title: string;
  beforeLabel: string;
  afterLabel: string;
  silos: readonly string[];
  beforePoints: readonly string[];
  hubCaption: string;
  afterPoints: readonly string[];
  className?: string;
};

type Q = (selector: string) => HTMLElement[];

/** IntersectionObserver margins (bottom inset) of the lazy build and of the play-once driver. */
const BUILD_AHEAD = "0px 0px 250% 0px"; // idle build, 2.5 viewports ahead
const BUILD_NOW = "0px 0px 20% 0px"; // synchronous fallback for a fast fling
const PLAY_AT = "0px 0px -35% 0px"; // play once the stage's top passes 65% of the viewport

const isAbove = (e: IntersectionObserverEntry) => e.boundingClientRect.bottom < (e.rootBounds?.top ?? 0);

/**
 * One IntersectionObserver notification for `el`: the first time it is within `rootMargin`, or
 * already above it. Like observeOnce (lib/inview.ts), but hands over the entry, so the caller can
 * tell "entered" from "already scrolled past" without a layout read.
 */
function watchOnce(el: Element, rootMargin: string, onHit: (entry: IntersectionObserverEntry) => void) {
  const io = new IntersectionObserver(
    (entries) => {
      const hit = entries.find((e) => e.isIntersecting || isAbove(e));
      if (!hit) return;
      io.disconnect();
      onHit(hit);
    },
    { rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/** BEFORE → AFTER as one paused timeline. Built per breakpoint (inside gsap.matchMedia). */
function buildTimeline(q: Q, layout: Layout, wide: boolean, onUpdate: () => void) {
  const slot = (i: number) => layout.slots[i % layout.slots.length];
  const lines = `[data-lines="${wide ? "wide" : "compact"}"]`;
  const glowLines = q(`${lines} [data-line-glow]`);
  const solidLines = q(`${lines} [data-line]`);
  const tracks = q("[data-track]");
  const tails = q("[data-tail]");
  const warns = q("[data-warn]");
  const oks = q("[data-ok]");
  const glow = q("[data-hub-glow]");
  const hub = q("[data-hub]");
  const ring = q("[data-ring]");
  const halos = q("[data-halo]");
  const indicator = q("[data-indicator]");
  const indicatorOn = q("[data-indicator-on]");
  const beforeLabels = wide ? q("[data-before-label]") : [];
  const afterPoints = wide ? q("[data-after-point]") : [];
  const checks = wide ? q("[data-after-point] [data-draw]") : [];

  // Reads first: GSAP parses each element's computed transform once (layout-dependent), for all
  // targets before anything else is written. Its parse also sets the individual translate/rotate/
  // scale properties to "none" (a write per element, so the next element's read would force a style
  // recalc): written up front for all of them, those become no-ops. None of these targets uses them.
  const transformed = [...tracks, ...glow, ...hub, ...ring, ...indicator, ...beforeLabels, ...afterPoints];
  transformed.forEach(({ style }) => (style.translate = style.rotate = style.scale = "none"));
  transformed.forEach((t) => gsap.getProperty(t, "x"));

  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" }, onUpdate });

  // BEFORE, written once now with a few sets that each cover many elements: GSAP reads a set's
  // current values and then writes them, so every set costs one forced style recalc (staggered
  // fromTo's read and wrote per element: ~30 of them, 100+ ms at 4x CPU). The tweens below are
  // plain .to(): their start values are this state, read when they first render (in GSAP's tick).
  const before = (targets: Element[], vars: gsap.TweenVars) => {
    if (targets.length) tl.set(targets, { ...vars, immediateRender: true }, 0);
  };
  // One element per silo: the stage-sized track moves (percent of the stage) and tilts, scales and
  // dims around the chip's centre (its transform-origin is the chip's AFTER position). First: GSAP
  // reads the computed transform-origin here, which needs layout, so before any transform is written.
  before(tracks, {
    xPercent: (i: number) => slot(i).before[0] - slot(i).after[0],
    yPercent: (i: number) => slot(i).before[1] - slot(i).after[1],
    rotation: (i: number) => slot(i).tilt,
    scale: 0.92,
    opacity: 0.72,
    transformOrigin: (i: number) => `${slot(i).after[0]}% ${slot(i).after[1]}%`,
  });
  // Visible only in BEFORE: tails, warning dots, labels. Visible only in AFTER: check dots, halos, indicator fill.
  const shownBefore = new Set<Element>([...tails, ...warns, ...beforeLabels]);
  before([...shownBefore, ...oks, ...halos, ...indicatorOn], { autoAlpha: (_i: number, el: Element) => (shownBefore.has(el) ? 1 : 0) });
  // Pop-ins: hidden and scaled down (glow, hub, ripple ring) or shifted down (outcome points).
  const pop = new Map<Element, readonly [scale: number, y: number]>([
    ...glow.map((el) => [el, [0.7, 0]] as const),
    ...hub.map((el) => [el, [0.6, 0]] as const),
    ...ring.map((el) => [el, [0.75, 0]] as const),
    ...afterPoints.map((el) => [el, [1, 10]] as const),
  ]);
  before([...pop.keys()], { autoAlpha: 0, scale: (_i: number, el: Element) => pop.get(el)![0], y: (_i: number, el: Element) => pop.get(el)![1] });
  const [hx, hy] = layout.hub;
  before([...glowLines, ...solidLines], { attr: { x2: hx, y2: hy } }); // attributes: no style read
  // Check marks in dash units 0..1 (pathLength 1), whatever their rendered size: a "1px,2px" dash
  // covers the whole mark; offset 1 hides it, round caps included.
  checks.forEach((c) => c.setAttribute("pathLength", "1"));
  before(checks, { strokeDasharray: "1px,2px", strokeDashoffset: "1px" });
  before(indicator, { xPercent: -100 });

  // 1. The chaos fades: dashed tails and (md+) the warning labels.
  tl.to(tails, { opacity: 0, duration: 0.35, ease: "power1.in" }, 0);
  if (wide) tl.to(beforeLabels, { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.05, ease: "power2.in", force3D: false }, 0);

  // 2. The silos travel into the ring and straighten up.
  tl.to(tracks, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, opacity: 1, duration: 1.1, stagger: 0.05 }, 0.1);
  tl.to(warns, { opacity: 0, duration: 0.3, ease: "none" }, 0.6);
  tl.to(oks, { autoAlpha: 1, duration: 0.3, ease: "none" }, 0.9);

  // 3. The hub lights up, with one ripple.
  // The big glow also scales: GSAP then composites it (3D) while it tweens, instead of repainting a big gradient.
  tl.to(glow, { autoAlpha: HUB_GLOW_OPACITY, scale: 1, duration: 1, ease: "power2.out" }, 0.55);
  tl.to(hub, { autoAlpha: 1, scale: 1, duration: 0.75, ease: "back.out(1.6)" }, 0.6);
  tl.to(ring, { scale: 1.5, duration: 0.9, ease: "power2.out" }, 0.8);
  tl.to(ring, { autoAlpha: 0.75, duration: 0.3, ease: "power1.out" }, 0.8);
  tl.to(ring, { autoAlpha: 0, duration: 0.6, ease: "power1.in" }, 1.1);

  // 4. Solid connectors draw from the hub to every silo; the silos pick up a cobalt halo.
  // The connector SVG spans the stage: give it its own layer only while lines draw, so each frame
  // re-rasters just the lines and not the grid and glow underneath (temporary will-change).
  tl.set(q(lines), { willChange: "transform" }, 0.95);
  tl.set(q(lines), { willChange: "auto" }, 1.95);
  // Same timing and ease as the former drawSVG "0%" → "100%": each line grows from the hub (x1, y1)
  // to its silo. The end values are the server attributes, so the finished picture is untouched.
  const draw = { duration: 0.6, stagger: 0.06, ease: "power2.out" };
  const lineEnd = { x2: (i: number) => slot(i).after[0], y2: (i: number) => slot(i).after[1] };
  tl.to(glowLines, { ...draw, attr: lineEnd }, 1);
  tl.to(solidLines, { ...draw, attr: lineEnd }, 1);
  // Fade only: a scale would give each small halo its own layer for the length of the tween.
  tl.to(halos, { autoAlpha: HALO_OPACITY, duration: 0.5, stagger: 0.05, ease: "power1.out" }, 1.2);

  // 5. (md+) Outcome points appear, their check marks draw in.
  if (wide) {
    tl.to(afterPoints, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", force3D: false }, 1.35);
    // autoRound: false — a px end unit makes GSAP round to whole pixels, i.e. 1 → 0 in one jump in
    // pathLength units.
    tl.to(checks, { strokeDashoffset: "0px", autoRound: false, duration: 0.4, stagger: 0.08, ease: "power1.out" }, 1.5);
  }

  // The toggle indicator follows the whole playhead (linear), so it tracks the play and tweenTo alike.
  const end = tl.duration();
  tl.to(indicator, { xPercent: 0, duration: end, ease: "none" }, 0);
  tl.to(indicatorOn, { autoAlpha: 1, duration: end, ease: "none" }, 0);
  return tl;
}

export default function SiloDiagram({
  titleId,
  title,
  beforeLabel,
  afterLabel,
  silos,
  beforePoints,
  hubCaption,
  afterPoints,
  className = "",
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  /** Stops the play-once scroll driver (its IntersectionObserver), if it hasn't fired yet. */
  const playRef = useRef<(() => void) | null>(null);
  /** The running playhead tween (tweenTo / delayed start), so a new command or a breakpoint change can stop it. */
  const driverRef = useRef<gsap.core.Tween | null>(null);
  /** The user's explicit choice; once set, scroll no longer drives the diagram (kept across breakpoint changes). */
  const choiceRef = useRef<0 | 1 | null>(null);
  const reducedRef = useRef(false);
  /** Deep link into this section at mount (decided once): finished picture, no scroll driver. */
  const targetRef = useRef(false);
  /** The play-once driver has started (or jumped to the end): a rebuild (breakpoint change) shows the result. */
  const playedRef = useRef(false);
  /** Builds the timeline now (normally the stage's IntersectionObservers do), e.g. for an early toggle. */
  const buildRef = useRef<(() => void) | null>(null);
  const afterRef = useRef(true);
  const [after, setAfter] = useState(true);
  const uid = useId().replace(/[^\w-]/g, "");

  const chips = silos.slice(0, COMPACT.slots.length);
  const labels = beforePoints.slice(0, LABELS.length);

  // Synchronous, so a deep-linked stage isn't hidden (CSS) until the lazy build. Otherwise only a
  // cheap check; the real setup is deferred below.
  useGSAP(
    () => {
      targetRef.current = isDeepTarget(root.current);
      if (targetRef.current) {
        gsap.set("[data-stage]", { autoAlpha: 1 });
        return;
      }
      const stage = root.current?.querySelector("[data-stage]");
      if (!stage || prefersReducedMotion()) return;
      // Landed in or below the diagram (reload, Back, /#platform): show the server picture (the
      // finished state) right after mount and never replay it; the lazy build then lands on
      // progress(1). One report only, so a stage that starts below the viewport keeps its
      // play-once entrance. (The idle-time observers came up to ~1 s later on a slow phone, so the
      // stage stayed blank in view and then replayed from the start.)
      const io = new IntersectionObserver(([e]) => {
        io.disconnect();
        if (!e.isIntersecting && !isAbove(e)) return;
        playedRef.current = true;
        gsap.set(stage, { autoAlpha: 1 });
      });
      io.observe(stage);
      return () => io.disconnect();
    },
    { scope: root },
  );

  const { contextSafe } = useIdleGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q: Q = (selector) => gsap.utils.toArray<HTMLElement>(selector, el);
      const stage = q("[data-stage]")[0];
      if (!stage) return;

      /**
       * Mirror the 50% point into React state (aria-pressed, legend). Fires on a crossing only.
       * Not while a user choice drives the playhead: show() sets the state at the click.
       */
      const sync = (progress: number) => {
        if (choiceRef.current !== null) return;
        const isAfter = progress >= 0.5;
        if (isAfter === afterRef.current) return;
        afterRef.current = isAfter;
        setAfter(isAfter);
      };

      const mm = gsap.matchMedia();
      let built = false;
      let stopAhead = () => {};
      let stopNow = () => {};
      let cancelIdle: (() => void) | null = null;
      const build = () => {
        if (built) return;
        built = true;
        stopAhead();
        stopNow();
        cancelIdle?.();
        // `motion` is listed so one condition always matches (matchMedia only calls back on a match).
        mm.add({ motion: MQ.motion, reduce: MQ.reduce, wide: WIDE_MQ }, setup);
      };
      const buildSoon = () => {
        cancelIdle ??= onIdle(build, 500);
      };

      const setup = (ctx: gsap.Context) => {
        const { reduce, wide } = ctx.conditions as Record<"motion" | "reduce" | "wide", boolean>;
        // Shown first: a write to this ancestor after the reads below would force a recalc of the whole stage.
        gsap.set(stage, { autoAlpha: 1 });
        const tl = buildTimeline(q, wide ? WIDE : COMPACT, wide, () => sync(tl.progress()));
        tlRef.current = tl;
        reducedRef.current = reduce;

        // Deep link into this section (#problem): the stage is already visible, so don't rewind
        // it to BEFORE for an entrance; the toggle still plays the story.
        if (reduce || targetRef.current || choiceRef.current !== null || playedRef.current) {
          // Reduced motion, deep link or already played: the finished picture (or the user's pick).
          // No scroll driver.
          tl.progress(choiceRef.current ?? 1);
        } else {
          // Play once, ~2 s, when the stage is well in view. Already above the viewport (page opened
          // below it, or flung past before this observer's first report): the finished picture, once.
          playRef.current = watchOnce(stage, PLAY_AT, (entry) => {
            playRef.current = null;
            playedRef.current = true;
            if (isAbove(entry)) {
              tl.progress(1);
              return;
            }
            driverRef.current?.kill();
            driverRef.current = gsap.delayedCall(0.25, () => {
              driverRef.current = tl.tweenTo(tl.duration(), { duration: tl.duration(), ease: "none" });
            });
          });
        }
        sync(tl.progress());

        return () => {
          playRef.current?.();
          playRef.current = null;
          driverRef.current?.kill();
          driverRef.current = null;
          tlRef.current = null;
        };
      };

      buildRef.current = build;
      if (prefersReducedMotion() || targetRef.current) {
        // The server HTML already is the finished picture: build only when the toggle is used.
        // Shown inline too, so it stays visible if the motion preference changes later.
        gsap.set(stage, { autoAlpha: 1 });
        // A toggle click before this idle setup ran (deep link, reduced motion) had nothing to
        // build yet: apply it now (setup() lands on the chosen state).
        if (choiceRef.current !== null) build();
      } else {
        // Off the scroll path: 2.5 viewports ahead, build in an idle period. Within 20% of the
        // viewport (a fling outran the idle callback), build now. Above the viewport (opened below
        // the diagram): already shown as the finished picture at mount (see above), so idle as well.
        stopAhead = watchOnce(stage, BUILD_AHEAD, buildSoon);
        stopNow = watchOnce(stage, BUILD_NOW, (entry) => (isAbove(entry) ? buildSoon() : build()));
      }
      return () => {
        stopAhead();
        stopNow();
        cancelIdle?.();
        buildRef.current = null;
        mm.revert();
      };
    },
    { scope: root },
  );

  const show = contextSafe((target: 0 | 1) => {
    // Toggled before the timeline exists (lazy build, reduced motion, deep link): build it first, then animate.
    if (!tlRef.current) buildRef.current?.();
    choiceRef.current = target;
    // aria-pressed and the legend follow the click at once (sync() ignores the playhead from now on).
    afterRef.current = target === 1;
    setAfter(target === 1);
    // Stop the scroll driver for this session, but keep the timeline where it is.
    playRef.current?.();
    playRef.current = null;
    driverRef.current?.kill();
    driverRef.current = null;

    const tl = tlRef.current;
    if (!tl) return;
    if (reducedRef.current) {
      tl.progress(target);
      return;
    }
    const to = target * tl.duration();
    const distance = Math.abs(to - tl.time());
    driverRef.current = tl.tweenTo(to, {
      duration: Math.max(0.35, distance * (target ? 0.8 : 0.55)),
      ease: "power1.inOut",
    });
  });

  return (
    <div ref={root} className={`card overflow-hidden rounded-[var(--radius-panel)] ${className}`}>
      {/* Header: title + segmented control. */}
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8 lg:px-10">
        <h3 id={titleId} className="text-h3 text-gradient w-fit text-balance">
          {title}
        </h3>

        <div
          role="group"
          aria-labelledby={titleId}
          className="relative grid w-full shrink-0 grid-cols-2 rounded-full border border-sand/15 bg-night/70 p-1 sm:w-auto"
        >
          {/* Indicator: server state = AFTER (right half). GSAP moves it with the playhead. */}
          <span aria-hidden data-indicator className="pointer-events-none absolute inset-y-1 left-1/2 w-[calc(50%-0.25rem)]">
            <span className="absolute inset-0 rounded-full border border-sand/20 bg-sand/10" />
            <span
              data-indicator-on
              className="absolute inset-0 rounded-full bg-cobalt shadow-[0_8px_28px_-10px_rgb(0_0_210/0.95)]"
            />
            {/* Non-colour boundary on top of both layers, so before and after both reach ≥ 3:1 on the
                track (cobalt alone is ~1.8:1, the sand base ~1.6:1; WCAG 1.4.11). Static, no animation. */}
            <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/60" />
          </span>
          <ToggleButton pressed={!after} onClick={() => show(0)}>
            {beforeLabel}
          </ToggleButton>
          <ToggleButton pressed={after} onClick={() => show(1)}>
            {afterLabel}
          </ToggleButton>
        </div>
      </div>

      <div className="border-t border-sand/10 lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
        {/* ---------- Stage (decorative) ---------- */}
        <div
          data-stage
          data-reveal
          aria-hidden
          className="pointer-events-none relative h-[28rem] select-none overflow-hidden md:h-[30rem] lg:h-[34rem]"
        >
          <div className="bg-grid absolute inset-0 opacity-70" />
          {/* Hub glow (radial gradient, no blur filter): positioner > glow (GSAP scale + opacity). */}
          <div className={POSITIONER} style={place(COMPACT.hub, WIDE.hub)}>
            <div
              data-hub-glow
              className="glow-cobalt h-[20rem] w-[24rem] md:h-[26rem] md:w-[36rem]"
              style={{ opacity: HUB_GLOW_OPACITY }}
            />
          </div>

          {/* Connectors: viewBox in stage %, stretched with the stage; non-scaling strokes stay crisp.
              Both sets stay in the server HTML: which one shows depends on the viewport width, which
              the server doesn't know (one set after mount = a hydration mismatch, or no connectors
              without JS). The hidden set is display:none (no layout or paint), ~13 nodes. */}
          <Connectors id={`${uid}-c`} layout={COMPACT} variant="compact" className="md:hidden" />
          <Connectors id={`${uid}-w`} layout={WIDE} variant="wide" className="hidden md:block" />

          {/* Warning labels (md+), visible only in the BEFORE state. */}
          <div className="hidden md:block">
            {labels.map((label, i) => (
              <div key={label} className={`${POSITIONER} z-10`} style={place(LABELS[i], LABELS[i])}>
                <span
                  data-before-label
                  className="invisible inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-dashed border-blush/35 bg-night/60 px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-[0.12em] text-blush/85 opacity-0"
                >
                  <span className="size-1.5 rounded-full bg-blush" />
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Silo chips: track (stage-sized; GSAP moves it and tilts/scales/fades it around the chip) >
              positioner (centres) > chip. */}
          {chips.map((label, i) => (
            <div key={label} data-track className="absolute inset-0">
              <div className={`${POSITIONER} z-10`} style={place(COMPACT.slots[i].after, WIDE.slots[i].after)}>
                <div className="relative">
                  <span data-halo className="glow-cobalt absolute -inset-x-6 -inset-y-5 -z-10" style={{ opacity: HALO_OPACITY }} />
                  <span
                    data-tail
                    className={`absolute top-1/2 h-px w-10 bg-[repeating-linear-gradient(90deg,rgb(235_232_227/0.6)_0_4px,transparent_4px_8px)] opacity-0 md:w-16 ${TAILS[i % TAILS.length]}`}
                  />
                  <span
                    className="relative flex w-max max-w-[7.75rem] items-center gap-2 rounded-xl border border-transparent px-2.5 py-1.5 text-[0.6875rem] font-bold leading-tight text-sand/90 md:max-w-[9.5rem] md:px-3 md:py-2 md:text-xs lg:max-w-[10.5rem] lg:text-[0.8125rem] xl:max-w-[14.5rem]"
                    style={CHIP_SURFACE}
                  >
                    <span className="relative size-2 shrink-0">
                      <span
                        data-warn
                        className="absolute inset-0 rounded-full bg-blush opacity-0 shadow-[0_0_0_3px_rgb(220_200_194/0.18)]"
                      />
                      <span data-ok className="absolute inset-0 rounded-full bg-cyan shadow-[0_0_0_3px_rgb(143_224_255/0.18)]" />
                    </span>
                    <span className="min-w-0 text-balance">{label}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Hub: positioner > ripple ring + card. */}
          <div className={`${POSITIONER} z-20`} style={place(COMPACT.hub, WIDE.hub)}>
            <span data-ring className="absolute -inset-4 rounded-[2rem] border border-cyan/45 opacity-0" />
            <div
              data-hub
              className="card-cobalt relative flex flex-col items-center rounded-[1.5rem] px-3.5 py-3 text-center shadow-[0_20px_60px_-20px_rgb(0_0_210/0.9)] md:rounded-[1.75rem] md:px-5 md:py-4"
            >
              <Logo className="h-auto w-20 text-white md:w-28 xl:w-32" />
              <p className="mt-0.5 max-w-[7rem] text-balance text-[0.6875rem] leading-snug text-sand/80 md:max-w-[9rem] md:text-xs xl:max-w-[10rem] xl:text-[0.8125rem]">
                {hubCaption}
              </p>
            </div>
          </div>

          {/* Outcome points (md+), visible in the AFTER state. */}
          <ul className="absolute inset-x-4 bottom-5 z-20 hidden flex-wrap justify-center gap-2 md:flex">
            {afterPoints.map((point) => (
              <li
                key={point}
                data-after-point
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-night/75 px-3 py-1.5 text-xs font-bold text-sand/90"
              >
                <Icon name="check" className="size-4 text-cyan" strokeWidth={1.8} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- Legend: the same story as text ---------- */}
        <div className="grid gap-8 border-t border-sand/10 p-5 sm:grid-cols-2 sm:gap-10 sm:p-8 lg:grid-cols-1 lg:content-center lg:border-l lg:border-t-0">
          <LegendList
            label={beforeLabel}
            points={beforePoints}
            active={!after}
            tone="before"
          />
          <LegendList label={afterLabel} points={afterPoints} active={after} tone="after" />
        </div>
      </div>
    </div>
  );
}

function ToggleButton({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      // Below 360px "Without iO Bonzai" would wrap: one line with less padding and 11px text (the
      // chip size), which fits the ~114px half of the track at 320px.
      className={`relative z-10 min-h-11 rounded-full px-2.5 text-[0.8125rem] font-bold leading-tight text-balance transition-colors duration-300 max-[359px]:whitespace-nowrap max-[359px]:px-1.5 max-[359px]:text-[0.6875rem] sm:px-5 sm:text-sm ${
        pressed ? "text-white" : "text-sand/70 hover:text-sand"
      }`}
    >
      {children}
    </button>
  );
}

function LegendList({
  label,
  points,
  active,
  tone,
}: {
  label: string;
  points: readonly string[];
  active: boolean;
  tone: "before" | "after";
}) {
  const before = tone === "before";
  return (
    // Inactive list stays readable (≥ 4.5:1): sand/85 at 70% opacity on ink is ~5.8:1.
    <div className={`transition-opacity duration-500 ${active ? "opacity-100" : "opacity-70"}`}>
      <h4
        className={`flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.14em] ${before ? "text-blush" : "text-cyan"}`}
      >
        <span
          aria-hidden
          className={`size-1.5 rounded-full ${before ? "bg-blush" : "bg-cyan shadow-[0_0_0_4px_rgb(143_224_255/0.14)]"}`}
        />
        {/* Uppercase label: brand() keeps "iO" lower-case and "iO Bonzai" on one line. */}
        <span>{brand(label)}</span>
      </h4>
      <ul className="mt-4 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-3 text-[0.9375rem] leading-snug text-sand/85">
            {before ? (
              <span aria-hidden className="mt-px grid size-5 shrink-0 place-items-center rounded-full border border-blush/40 text-blush">
                <Icon name="close" className="size-3" strokeWidth={2} />
              </span>
            ) : (
              <Icon name="check" className="mt-px size-5 shrink-0 text-cyan" strokeWidth={1.8} />
            )}
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Hub-to-silo connector lines for one layout (a soft glow stroke under a crisp gradient stroke). */
function Connectors({
  id,
  layout,
  variant,
  className,
}: {
  id: string;
  layout: Layout;
  variant: "compact" | "wide";
  className: string;
}) {
  const [hx, hy] = layout.hub;
  return (
    <svg
      data-lines={variant}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      className={`absolute inset-0 size-full ${className}`}
    >
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={hx} cy={hy} r="50">
          <stop offset="0" stopColor="#8fe0ff" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#aecef8" stopOpacity="0.55" />
          <stop offset="1" stopColor="#aecef8" stopOpacity="0.3" />
        </radialGradient>
      </defs>
      {layout.slots.map(({ after: [x, y] }) => (
        <line
          key={`g${x}-${y}`}
          data-line-glow
          x1={hx}
          y1={hy}
          x2={x}
          y2={y}
          stroke="#8fe0ff"
          strokeOpacity="0.12"
          strokeWidth="6"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {layout.slots.map(({ after: [x, y] }) => (
        <line
          key={`l${x}-${y}`}
          data-line
          x1={hx}
          y1={hy}
          x2={x}
          y2={y}
          stroke={`url(#${id})`}
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
