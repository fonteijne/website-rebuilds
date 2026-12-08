"use client";

/**
 * SiloDiagram: the signature before/after visual of the Problem section,
 * "From AI silos to one AI layer" (gsap-skills: gsap-react, gsap-timeline,
 * gsap-scrolltrigger, gsap-plugins (DrawSVG), gsap-performance).
 *
 * One paused timeline runs from BEFORE (silo chips scattered, tilted and dimmed, each with a
 * warning dot and a dashed line to nowhere, plus the "before" labels) to AFTER (the chips settle
 * into a ring around the glowing iO Bonzai hub, solid connectors draw in and the outcome points
 * appear with check marks).
 *
 * - The server HTML is the AFTER state: without JS and with reduced motion it is the finished picture.
 * - Drivers: desktop (MQ.desktop + motion) scrubs with scroll (scrub 0.6, no pin); smaller screens
 *   play it once when half of the stage is in view. If the stage is scrolled past while it plays,
 *   the playhead tween just finishes off-screen (jumping to the end with tl.progress(1) rendered
 *   every remaining tween inside one scroll event: a 60-100 ms frame on a phone fling).
 *   The segmented toggle tweens the playhead with
 *   tl.tweenTo(); its first use kills the scroll driver for the rest of the session, so the user
 *   stays in control. Reduced motion: the toggle jumps instantly (progress 0/1). Deep link into the
 *   section (isDeepTarget at mount, also after a client navigation): the stage is shown at mount
 *   and keeps the finished picture, no scroll driver (the toggle still animates).
 * - Lazy (gsap-performance): the timeline (~25 tweens, CSS reads and measuring) is built when the
 *   stage comes within one viewport of the screen (IntersectionObserver), not in the load window.
 *   One viewport ahead, so the BEFORE state is in place before the stage scrolls into view.
 * - Connectors: non-scaling strokes (crisp on the stretched viewBox) made DrawSVG re-measure every
 *   line on every frame (getScreenCTM + getBBox, a forced layout per tick). Their screen length is
 *   measured once per build instead and the dash is tweened directly (same look: drawn from the hub).
 * - Positions are % of the stage. Each chip sits in a full-stage "track" layer that moves with
 *   xPercent/yPercent, i.e. percent of the stage: resize-safe, no measuring, transform only.
 *   Elements GSAP transforms never carry Tailwind translate/rotate classes (GSAP would bake those
 *   into px); centring lives on a separate positioner element.
 * - Only transform, opacity and stroke dashes (connectors, check marks) animate. React state
 *   changes only when the playhead crosses 50% (aria-pressed + legend emphasis), never per frame.
 * - The stage is aria-hidden; the before/after meaning is in the visible lists next to it.
 */
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { brand } from "@/components/ui/BrandText";
import { gsap, ScrollTrigger, useGSAP, useIdleGSAP, MQ, isDeepTarget } from "@/lib/gsap";
import { observeOnce } from "@/lib/inview";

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

/** Dash for a connector that hides it entirely (zero dash, endless gap). */
const NO_DASH = "0px,99999px";

/**
 * On-screen length of each connector line. The viewBox is 100 x 100 stretched over the SVG box
 * (preserveAspectRatio none), and dashes of non-scaling strokes are in screen px, so one layout
 * read of the SVG box is enough (+1 px so a finished dash always covers the line end).
 */
function screenLengths(svg: Element | undefined, lines: Element[]) {
  const box = svg?.getBoundingClientRect();
  const sx = (box?.width ?? 0) / 100;
  const sy = (box?.height ?? 0) / 100;
  const n = (el: Element, attr: string) => Number(el.getAttribute(attr)) || 0;
  return new Map(lines.map((l) => [l, Math.hypot((n(l, "x2") - n(l, "x1")) * sx, (n(l, "y2") - n(l, "y1")) * sy) + 1]));
}

/** BEFORE → AFTER as one paused timeline. Built per breakpoint (inside gsap.matchMedia). */
function buildTimeline(q: Q, layout: Layout, wide: boolean, onUpdate: () => void) {
  const slot = (i: number) => layout.slots[i % layout.slots.length];
  const lines = `[data-lines="${wide ? "wide" : "compact"}"]`;
  // Measure first, before the fromTo's below write their start states (no read-after-write).
  const glowLines = q(`${lines} [data-line-glow]`);
  const solidLines = q(`${lines} [data-line]`);
  const length = screenLengths(q(lines)[0], [...glowLines, ...solidLines]);
  const dashTo = (_i: number, el: Element) => `${length.get(el) ?? 0}px,99999px`;
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" }, onUpdate });

  // 1. The chaos fades: dashed tails and (md+) the warning labels.
  tl.fromTo(q("[data-tail]"), { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power1.in" }, 0);
  if (wide) {
    tl.fromTo(
      q("[data-before-label]"),
      { autoAlpha: 1, y: 0 },
      { autoAlpha: 0, y: -10, duration: 0.4, stagger: 0.05, ease: "power2.in" },
      0,
    );
  }

  // 2. The silos travel into the ring and straighten up.
  tl.fromTo(
    q("[data-track]"),
    {
      xPercent: (i: number) => slot(i).before[0] - slot(i).after[0],
      yPercent: (i: number) => slot(i).before[1] - slot(i).after[1],
    },
    { xPercent: 0, yPercent: 0, duration: 1.1, stagger: 0.05 },
    0.1,
  );
  tl.fromTo(
    q("[data-chip]"),
    { rotation: (i: number) => slot(i).tilt, scale: 0.92, opacity: 0.72 },
    { rotation: 0, scale: 1, opacity: 1, duration: 1.1, stagger: 0.05 },
    0.1,
  );
  tl.fromTo(q("[data-warn]"), { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "none" }, 0.6);
  tl.fromTo(q("[data-ok]"), { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "none" }, 0.9);

  // 3. The hub lights up, with one ripple.
  // Glows also scale: GSAP then composites them (3D) while they tween, instead of repainting big gradients.
  tl.fromTo(q("[data-hub-glow]"), { opacity: 0, scale: 0.7 }, { opacity: HUB_GLOW_OPACITY, scale: 1, duration: 1, ease: "power2.out" }, 0.55);
  tl.fromTo(q("[data-hub]"), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.75, ease: "back.out(1.6)" }, 0.6);
  const ring = q("[data-ring]");
  tl.fromTo(ring, { scale: 0.75 }, { scale: 1.5, duration: 0.9, ease: "power2.out" }, 0.8);
  tl.fromTo(ring, { opacity: 0 }, { opacity: 0.75, duration: 0.3, ease: "power1.out" }, 0.8);
  tl.to(ring, { opacity: 0, duration: 0.6, ease: "power1.in" }, 1.1);

  // 4. Solid connectors draw from the hub to every silo; the silos pick up a cobalt halo.
  // The connector SVG spans the stage: give it its own layer only while lines draw, so each frame
  // re-rasters just the lines and not the grid and glow underneath (temporary will-change).
  tl.set(q(lines), { willChange: "transform" }, 0.95);
  tl.set(q(lines), { willChange: "auto" }, 1.95);
  // Same timing and ease as the former drawSVG "0%" → "100%": the dash grows from the hub (x1, y1).
  const draw = { duration: 0.6, stagger: 0.06, ease: "power2.out" };
  tl.fromTo(glowLines, { strokeDasharray: NO_DASH }, { ...draw, strokeDasharray: dashTo }, 1);
  tl.fromTo(solidLines, { strokeDasharray: NO_DASH }, { ...draw, strokeDasharray: dashTo }, 1);
  // Drawn: no dash at all, so a later resize (longer lines) never leaves a finished line short.
  tl.set([...glowLines, ...solidLines], { strokeDasharray: "none" }, 1 + draw.duration + draw.stagger * (solidLines.length - 1));
  tl.fromTo(
    q("[data-halo]"),
    { opacity: 0, scale: 0.8 },
    { opacity: HALO_OPACITY, scale: 1, duration: 0.5, stagger: 0.05, ease: "power1.out" },
    1.2,
  );

  // 5. (md+) Outcome points appear, their check marks draw in.
  if (wide) {
    tl.fromTo(
      q("[data-after-point]"),
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power2.out" },
      1.35,
    );
    tl.fromTo(q("[data-after-point] [data-draw]"), { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.4, stagger: 0.08, ease: "power1.out" }, 1.5);
  }

  // The toggle indicator follows the whole playhead (linear), so it tracks scrub and tweenTo alike.
  const end = tl.duration();
  tl.fromTo(q("[data-indicator]"), { xPercent: -100 }, { xPercent: 0, duration: end, ease: "none" }, 0);
  tl.fromTo(q("[data-indicator-on]"), { opacity: 0 }, { opacity: 1, duration: end, ease: "none" }, 0);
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
  /** The scroll driver (scrub trigger on desktop, play-once trigger below). */
  const triggerRef = useRef<ScrollTrigger | null>(null);
  /** The running playhead tween (tweenTo / delayed start), so a new command or a breakpoint change can stop it. */
  const driverRef = useRef<gsap.core.Tween | null>(null);
  /** The user's explicit choice; once set, scroll no longer drives the diagram (kept across breakpoint changes). */
  const choiceRef = useRef<0 | 1 | null>(null);
  const reducedRef = useRef(false);
  /** Deep link into this section at mount (decided once): finished picture, no scroll driver. */
  const targetRef = useRef(false);
  /** Builds the timeline now (normally the stage's IntersectionObserver does), e.g. for an early toggle. */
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
      if (targetRef.current) gsap.set("[data-stage]", { autoAlpha: 1 });
    },
    { scope: root },
  );

  const { contextSafe } = useIdleGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q: Q = (selector) => gsap.utils.toArray<HTMLElement>(selector, el);

      /** Mirror the 50% point into React state (aria-pressed, legend). Fires on a crossing only. */
      const sync = (progress: number) => {
        const isAfter = progress >= 0.5;
        if (isAfter === afterRef.current) return;
        afterRef.current = isAfter;
        setAfter(isAfter);
      };

      const mm = gsap.matchMedia();
      let built = false;
      const build = () => {
        if (built) return;
        built = true;
        stop();
        // `motion` is listed so one condition always matches (matchMedia only calls back on a match).
        mm.add({ motion: MQ.motion, reduce: MQ.reduce, wide: WIDE_MQ, desktop: MQ.desktop }, setup);
      };

      const setup = (ctx: gsap.Context) => {
        const { reduce, wide, desktop } = ctx.conditions as Record<"motion" | "reduce" | "wide" | "desktop", boolean>;
        const stage = q("[data-stage]");
        gsap.set(stage, { autoAlpha: 1 });

        const tl = buildTimeline(q, wide ? WIDE : COMPACT, wide, () => sync(tl.progress()));
        tlRef.current = tl;
        reducedRef.current = reduce;

        // Deep link into this section (#problem): the stage is already visible, so don't rewind
        // it to BEFORE for an entrance; the toggle still plays the story.
        if (reduce || targetRef.current || choiceRef.current !== null) {
          // Reduced motion or deep link: the finished picture (or the user's pick). No scroll drivers.
          tl.progress(choiceRef.current ?? 1);
        } else if (desktop) {
          triggerRef.current = ScrollTrigger.create({
            trigger: stage[0],
            start: "top 65%",
            end: "center 40%",
            scrub: 0.6,
            animation: tl,
          });
        } else {
          // Smaller screens: no scrub. Play once when half of the stage is in view. No onLeave
          // jump: a stage scrolled past (or a page opened below it) just finishes the tween off-screen.
          triggerRef.current = ScrollTrigger.create({
            trigger: stage[0],
            start: "center 90%",
            once: true,
            onEnter: () => {
              driverRef.current?.kill();
              driverRef.current = gsap.delayedCall(0.25, () => {
                driverRef.current = tl.tweenTo(tl.duration(), { duration: tl.duration(), ease: "none" });
              });
            },
          });
        }
        sync(tl.progress());

        return () => {
          driverRef.current?.kill();
          driverRef.current = null;
          triggerRef.current = null;
          tlRef.current = null;
        };
      };

      // Build when the stage is within one viewport below the screen (or already above it).
      const stop = observeOnce(q("[data-stage]"), build, "0px 0px 100% 0px");
      buildRef.current = build;
      return () => {
        stop();
        buildRef.current = null;
        mm.revert();
      };
    },
    { scope: root },
  );

  const show = contextSafe((target: 0 | 1) => {
    // Toggled before the stage came near (lazy build): build the timeline first, then animate.
    if (!tlRef.current) buildRef.current?.();
    choiceRef.current = target;
    const st = triggerRef.current;
    if (st) {
      // Stop the scroll driver for this session, but keep the timeline where it is.
      st.getTween()?.kill();
      st.kill(false, true);
      triggerRef.current = null;
    }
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

          {/* Connectors: viewBox in stage %, stretched with the stage; non-scaling strokes stay crisp. */}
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

          {/* Silo chips: track (moves, stage-sized) > positioner (centres) > chip (tilts, scales, fades). */}
          {chips.map((label, i) => (
            <div key={label} data-track className="absolute inset-0">
              <div className={`${POSITIONER} z-10`} style={place(COMPACT.slots[i].after, WIDE.slots[i].after)}>
                <div data-chip className="relative">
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
