"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, onIdle, MQ } from "@/lib/gsap";
import { hero } from "@/lib/content";
import Logo from "@/components/ui/Logo";
import Icon from "@/components/ui/Icon";

/**
 * Animated recreation of the real Bonzai Chat UI (screenshot on iobonzai.com): model picker,
 * greeting, prompt and an on-brand answer. Pure HTML/CSS + one GSAP timeline that plays
 * once when the hero is visible (gsap-skills: gsap-react, gsap-timeline, gsap-performance).
 *
 * - SSR renders the "start" state only where it will play: the prompt, answer and tags are
 *   hidden and the placeholder shown only when JS runs and motion is allowed
 *   (`motion-safe:[.js_&]:` variants). Without JS (or after the layout's 4 s failsafe) and under
 *   reduced motion the first paint is already the end state: typed prompt, no placeholder, the
 *   answer. Reduced motion only moves the picker to the picked model, in the hydration commit.
 * - matchMedia is set up at hydration (cheap); the motion timeline and its ScrollTrigger (which
 *   measures the layout) are built in an idle callback (onIdle), not in the hydration commit.
 *   CSS already shows its start state, so at desktop the intro just starts one idle callback later.
 * - The whole intro is about 4 s of motion (WCAG 2.2.2: auto-playing motion under 5 s needs no
 *   pause control): one glide to the picked model, capped typing time, a short answer phase. Once
 *   it has started it never replays: a rebuild (picker breakpoint) jumps to the end state.
 * - Reduced motion: the final state, no movement.
 * - Transform/opacity only; the typing effect reveals pre-rendered characters (no text
 *   updates per frame, no React state).
 * - Decorative: the whole mock is aria-hidden (the hero copy carries the message).
 */

const monogram: Record<string, string> = { openai: "O", google: "G", anthropic: "A" };

/**
 * Where the model list is shown: the same (rem-based) breakpoints as its classes
 * `hidden sm:block lg:hidden xl:block`. Between lg and xl the mock is too narrow for it.
 */
const PICKER_MQ = "(width >= 40rem) and (width < 64rem), (width >= 80rem)";

function ModelIcon({ icon }: { icon: string }) {
  if (icon === "bonzai") return <Logo variant="mark" className="size-5 text-sand" />;
  if (icon === "feather")
    return (
      <svg viewBox="0 0 24 24" className="size-5 text-sand/80" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M19 5c-6 0-11 4.5-11 11v3m0-3c4 0 8-2 9.5-6M8 16l-3 3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <span className="grid size-5 place-items-center rounded-full border border-sand/40 text-[0.6rem] font-bold text-sand/90">
      {monogram[icon] ?? "•"}
    </span>
  );
}

export default function HeroMock() {
  const root = useRef<HTMLDivElement>(null);
  const { mock } = hero;
  const chars = Array.from(mock.prompt);
  // The model that gets picked in the animation (Anthropic, last item).
  const pickIndex = mock.models.length - 1;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const mm = gsap.matchMedia();
      // Set when the intro starts (not when it finishes), so a rebuild mid-intro (rotating a tablet,
      // a split-screen resize across the picker breakpoint) shows the end state instead of replaying
      // the sequence from the start: total motion stays under 5 s.
      let played = false;
      // No `.js` gate (layout failsafe removed it: hydration took > 4 s): the hidden-start CSS no
      // longer applies, so show the end state instead of an intro without its start state.
      const gated = () => document.documentElement.classList.contains("js");

      // `picker` is a condition so the timeline is rebuilt when the model list appears or
      // disappears: its steps and offsets depend on that layout.
      mm.add({ reduce: MQ.reduce, motion: MQ.motion, picker: PICKER_MQ }, (ctx, contextSafe) => {
        const { reduce, picker } = ctx.conditions as { reduce: boolean; picker: boolean };
        const highlight = q("[data-highlight]")[0] as HTMLElement | undefined;
        const items = q("[data-model]") as HTMLElement[];
        const pickerVisible = picker && !!highlight;
        const offsetOf = (i: number) => (items[i] && items[0] ? items[i].offsetTop - items[0].offsetTop : 0);
        const setActive = (index: number) => items.forEach((m, i) => m.toggleAttribute("data-active", i === index));
        // mm.revert() undoes GSAP's inline styles but not attributes: go back to the SSR state.
        const reset = () => setActive(0);

        const final = () => {
          gsap.set(q("[data-placeholder]"), { autoAlpha: 0 });
          gsap.set(q("[data-char]"), { autoAlpha: 1 });
          gsap.set(q("[data-late]"), { autoAlpha: 1, y: 0, scale: 1 });
          gsap.set(q("[data-line]"), { scaleX: 1 });
          gsap.set(q("[data-cursor]"), { autoAlpha: 0 });
          if (pickerVisible && highlight) gsap.set(highlight, { y: offsetOf(pickIndex) });
          setActive(pickIndex);
        };

        // Reduced motion (CSS already shows the rest of the end state), an intro that has started,
        // or no `.js` gate: the end state, right here (for reduced motion: in the hydration commit).
        if (reduce || played || !gated()) {
          final();
          return reset;
        }

        // Motion: build the timeline when the main thread is idle. contextSafe records it in this
        // matchMedia context, so a breakpoint change reverts it like anything created right here.
        const build = contextSafe!(() => {
          if (played || !gated()) return final();

          // [data-char] and [data-late] start at opacity 0 via CSS (`motion-safe:[.js_&]:opacity-0`),
          // so no gsap.set for them: the tweens below read that as their start value. Only the answer
          // lines need a start transform (inside the hidden answer card, so nothing flashes).
          gsap.set(q("[data-line]"), { scaleX: 0, transformOrigin: "left center" });

          const tl = gsap.timeline({
            paused: true,
            defaults: { ease: "power3.out" },
            onStart: () => {
              played = true;
            },
          });
          // Timings keep the whole intro around 4 s (WCAG 2.2.2), see the header comment.
          // 1. cursor glides to the picked model in one move, highlight follows (where the picker is shown)
          if (pickerVisible && highlight) {
            tl.fromTo(q("[data-cursor]"), { autoAlpha: 0, x: 40, y: 10 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.45 }, 0.3);
            tl.to(highlight, { y: offsetOf(pickIndex), duration: 0.55, ease: "power2.inOut" }, ">+0.1");
            tl.to(q("[data-cursor]"), { y: offsetOf(pickIndex), duration: 0.55, ease: "power2.inOut" }, "<");
            tl.add(() => setActive(pickIndex));
            tl.to(q("[data-check]"), { scale: 1.25, duration: 0.12, yoyo: true, repeat: 1 }, "<");
            tl.to(q("[data-cursor]"), { autoAlpha: 0, duration: 0.25 }, ">+0.1");
            tl.to(q("[data-placeholder]"), { autoAlpha: 0, duration: 0.15 }, "<");
          } else {
            tl.add(() => setActive(pickIndex), 0.3);
            tl.to(q("[data-placeholder]"), { autoAlpha: 0, duration: 0.15 }, ">");
          }
          // 2. prompt types in: at most ~1 s however long the prompt copy is
          const typeStep = Math.min(0.022, 1 / Math.max(1, chars.length - 1));
          tl.to(q("[data-char]"), { autoAlpha: 1, duration: 0.01, stagger: typeStep, ease: "none" }, ">");
          // 3. send → answer builds up
          tl.to(q("[data-send]"), { scale: 0.86, duration: 0.1, yoyo: true, repeat: 1 }, ">+0.1");
          tl.fromTo(q("[data-answer]"), { y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4 }, ">");
          tl.to(q("[data-line]"), { scaleX: 1, duration: 0.5, stagger: 0.07, ease: "power2.out" }, "<+0.1");
          tl.fromTo(q("[data-tag]"), { y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.06 }, ">-0.2");

          // Play once the mock is on screen; pause if it leaves before finishing.
          const st = ScrollTrigger.create({
            trigger: el,
            start: "top 85%",
            end: "bottom top",
            onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
          });
          return () => {
            st.kill();
            tl.kill();
          };
        });
        const cancel = onIdle(build as () => void); // (gsap types contextSafe as returning Function)
        return () => {
          cancel();
          reset();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="relative select-none">
      <div className="card-night relative overflow-hidden rounded-[1.75rem] p-3 shadow-[0_40px_120px_-30px_rgb(0_0_210/0.65)] sm:p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgb(0_0_210/0.28),transparent_60%)]" />

        {/* lg → xl: the hero column is too narrow for two columns (model names truncated, greeting
            wrapped), so the mock uses its compact single-column layout there, as on phones. */}
        <div className="relative grid gap-3 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] sm:gap-4 lg:grid-cols-1 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          {/* Left: brand pill + model picker */}
          <div className="flex flex-col gap-3">
            <div className="flex w-fit items-center gap-2 rounded-xl bg-night/80 px-3 py-2 ring-1 ring-sand/10">
              <Logo variant="mark" className="size-5 text-sand" />
              <span className="text-sm font-bold text-sand">{mock.brand}</span>
            </div>
            {/* Visibility must match PICKER_MQ. sm → lg: rows are 8px tighter (gap-2 px-2) so the picked
                "iO Bonzai Anthropic" + its check fit without an ellipsis; xl+ keeps the roomier spacing. */}
            <div className="relative hidden rounded-2xl bg-white/[0.045] p-2 ring-1 ring-sand/10 sm:block lg:hidden xl:block">
              <p className="px-2 pb-2 pt-1 text-xs text-sand/40">{mock.searchPlaceholder}</p>
              <ul className="relative">
                <span
                  data-highlight
                  className="absolute inset-x-0 top-0 h-10 rounded-xl bg-night/90 ring-1 ring-sand/10"
                />
                {mock.models.map((m, i) => (
                  <li
                    key={m.id}
                    data-model
                    data-active={i === 0 ? "" : undefined}
                    className="group/m relative flex h-10 items-center gap-2.5 rounded-xl px-2.5 text-[0.8rem] font-bold text-sand/70 data-[active]:text-sand sm:max-lg:gap-2 sm:max-lg:px-2"
                  >
                    <ModelIcon icon={m.icon} />
                    <span className="truncate">{m.label}</span>
                    <span
                      data-check
                      className="ml-auto hidden size-4 place-items-center rounded-full bg-cobalt text-white group-data-[active]/m:grid"
                    >
                      <Icon name="check" className="size-4" strokeWidth={2.4} />
                    </span>
                  </li>
                ))}
                {/* pointer cursor */}
                <span data-cursor className="absolute right-6 top-4 opacity-0 [.js_&]:opacity-0">
                  <svg viewBox="0 0 24 24" className="size-5 drop-shadow" aria-hidden>
                    <path d="M5 3l14 8-6 1.6L10 19 5 3Z" fill="#fff" stroke="#00000f" strokeWidth="1.2" strokeLinejoin="round" />
                  </svg>
                </span>
              </ul>
            </div>
          </div>

          {/* Right: chat */}
          <div className="relative flex flex-col justify-between gap-4 rounded-2xl bg-white/[0.035] p-4 ring-1 ring-sand/10">
            <div className="flex flex-col items-center pt-2 text-center">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-cobalt shadow-[0_0_30px_rgb(0_0_210/0.7)]">
                  <Logo variant="mark" className="size-6 text-white" />
                </span>
                <span className="text-xl font-bold tracking-tight text-white sm:text-2xl">{mock.greeting}</span>
              </div>
              <p className="mt-1 text-xs text-sand/60">{mock.greetingSub}</p>
              {/* Phones and lg → xl: the picker collapses into the selected-model chip. */}
              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-night/80 px-3 py-1.5 text-[0.7rem] font-bold text-sand ring-1 ring-sand/15 sm:hidden lg:inline-flex xl:hidden">
                <ModelIcon icon={mock.models[pickIndex].icon} />
                {mock.models[pickIndex].label}
              </span>
            </div>

            {/* Answer (appears after send) */}
            <div
              data-answer
              data-late
              className="rounded-xl bg-night/70 p-3 ring-1 ring-sand/10 motion-safe:[.js_&]:opacity-0"
            >
              <div className="flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-cobalt">
                  <Logo variant="mark" className="size-4 text-white" />
                </span>
                <span className="h-2 w-16 rounded-full bg-sand/25" />
              </div>
              <div className="mt-3 space-y-2">
                <span data-line className="block h-2 w-[92%] rounded-full bg-sand/20" />
                <span data-line className="block h-2 w-[80%] rounded-full bg-sand/20" />
                <span data-line className="block h-2 w-[64%] rounded-full bg-sky/30" />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {mock.tags.map((t) => (
                  <span
                    key={t}
                    data-tag
                    data-late
                    className="inline-flex items-center gap-1 rounded-full bg-cobalt/25 px-2 py-0.5 text-[0.65rem] font-bold text-sky ring-1 ring-sky/25 motion-safe:[.js_&]:opacity-0"
                  >
                    <Icon name="check" className="size-3" strokeWidth={2.4} />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Composer */}
            <div className="rounded-xl bg-[#3c3c47]/70 p-3 ring-1 ring-sand/10">
              <p className="relative min-h-[2.6em] text-[0.8rem] leading-snug text-sand">
                {/* Start state only where the intro plays (JS + motion): otherwise the typed prompt shows
                    and the placeholder would overlap it. */}
                <span data-placeholder className="absolute inset-0 text-sand/45 opacity-0 motion-safe:[.js_&]:opacity-100">
                  {mock.inputPlaceholder}
                </span>
                {chars.map((c, i) => (
                  <span key={i} data-char className="motion-safe:[.js_&]:opacity-0">
                    {c}
                  </span>
                ))}
              </p>
              <div className="mt-2 flex items-center gap-2 text-sand/70">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="m16.5 7.5-7.8 7.8a2 2 0 1 0 2.8 2.8l8-8a4 4 0 0 0-5.6-5.6l-8 8a6 6 0 0 0 8.5 8.5l6.6-6.6" strokeLinecap="round" />
                </svg>
                <span className="ml-auto text-[0.65rem] text-sand/45">{mock.usage}</span>
                <span data-send className="grid size-7 place-items-center rounded-full bg-cobalt text-white">
                  <Icon name="arrow" className="size-4 -rotate-90" strokeWidth={2.2} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
