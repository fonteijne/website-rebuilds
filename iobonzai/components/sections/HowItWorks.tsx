import type { CSSProperties } from "react";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import Magnet from "@/components/fx/Magnet";
import StepsTrack from "@/components/fx/StepsTrack";
import { cta, howItWorks } from "@/lib/content";

const ICONS: readonly IconName[] = ["plug", "sliders", "rocket"];

/** Connector fill (scaled by StepsTrack); the soft cyan shadow is static and scales with it. */
const FILL = "block size-full from-cyan to-sky/50 shadow-[0_0_10px_rgb(143_224_255/0.55)]";

/** ink-2 band that fades in and out of the night page: no hard seams with Platform and Use cases. */
const BAND: CSSProperties = {
  background:
    "linear-gradient(180deg, var(--color-night) 0%, var(--color-ink-2) 16%, var(--color-ink-2) 84%, var(--color-night) 100%)",
};

/** Icon tile: opaque surface + cyan/blush gradient hairline (padding-box / border-box, as `.card`). */
const TILE: CSSProperties = {
  background:
    "linear-gradient(160deg, var(--color-ink), var(--color-ink-2)) padding-box, linear-gradient(135deg, rgb(143 224 255 / 0.6), rgb(220 200 194 / 0.1) 55%, rgb(174 206 248 / 0.4)) border-box",
};

/**
 * How it works (research-cro.md §3.7): three steps to reduce perceived effort, then the demo CTA.
 * - <ol> with server-rendered steps; the number is decorative (the list already numbers them).
 * - StepsTrack (client) fills the connector between the icons as the section scrolls in:
 *   horizontal on lg (scaleX), a vertical line on the left below lg (scaleY). Reveal staggers
 *   the steps in. Reduced motion / no JS: lines full, icons lit, everything visible.
 * Server component.
 */
export default function HowItWorks() {
  const last = howItWorks.steps.length - 1;
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-title" className="section-y relative isolate overflow-hidden" style={BAND}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[12%] -z-10 flex justify-center">
        <div className="glow-cyan h-[26rem] w-[44rem] opacity-50 sm:w-[64rem]" />
      </div>

      <div className="container-x">
        <SectionHeading id="how-it-works-title" align="center" eyebrow={howItWorks.eyebrow} title={howItWorks.title} />

        <Reveal className="mt-14 sm:mt-16 lg:mt-20" y={28} stagger={0.12}>
          <StepsTrack className="mx-auto grid max-w-xl lg:max-w-none lg:grid-cols-3 lg:gap-x-10">
            {howItWorks.steps.map((step, i) => (
              <li
                key={step.n}
                data-reveal-item
                className="relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0 sm:gap-x-7 lg:block lg:pb-0"
              >
                {i < last ? (
                  <>
                    {/* Below lg: vertical segment from this icon down to the next one. */}
                    <span aria-hidden className="absolute bottom-3 left-[calc(1.75rem-0.5px)] top-[4.25rem] w-px bg-sand/10 lg:hidden">
                      <span data-fill="y" className={`${FILL} origin-top bg-linear-to-b`} />
                    </span>
                    {/* lg: horizontal segment from this icon to the next column's icon (gap-x-10 = 2.5rem). */}
                    <span
                      aria-hidden
                      className="absolute left-[4.75rem] right-[-1.75rem] top-[calc(2rem-0.5px)] hidden h-px bg-sand/10 lg:block"
                    >
                      <span data-fill="x" className={`${FILL} origin-left bg-linear-to-r`} />
                    </span>
                  </>
                ) : null}

                <div className="relative size-14 lg:size-16">
                  <span aria-hidden data-step-glow className="glow-cobalt absolute -inset-6 rounded-full" />
                  <span
                    className="relative grid size-full place-items-center rounded-2xl border border-transparent text-sky"
                    style={TILE}
                  >
                    <Icon name={ICONS[i % ICONS.length]} className="size-6 lg:size-7" />
                  </span>
                </div>

                <div className="min-w-0 lg:mt-9">
                  <span
                    aria-hidden
                    className="text-gradient inline-block text-[2.75rem] font-light leading-none tracking-[-0.04em] lg:text-[4.5rem]"
                  >
                    {step.n}
                  </span>
                  <h3 className="text-h3 mt-3 text-balance text-sand lg:mt-5">{step.title}</h3>
                  <p className="mt-3 max-w-[36ch] text-pretty text-sand/75">{step.body}</p>
                </div>
              </li>
            ))}
          </StepsTrack>
        </Reveal>

        <Reveal className="mt-14 flex flex-col items-center gap-4 text-center sm:mt-20" y={20}>
          <Magnet>
            <Button href={cta.primary.href}>{cta.primary.label}</Button>
          </Magnet>
          {/* Break between the two promises, not inside them. */}
          <p className="max-w-md text-sm text-sand/65">
            {cta.reassurance.split(" · ").map((part, i) => (
              <span key={part}>
                {i > 0 ? "\u00a0· " : null}
                <span className="inline-block">{part}</span>
              </span>
            ))}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
