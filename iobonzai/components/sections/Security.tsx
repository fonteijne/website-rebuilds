import type { CSSProperties } from "react";
import Link from "next/link";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import Icon, { type IconName } from "@/components/ui/Icon";
import Reveal from "@/components/fx/Reveal";
import DrawIcons from "@/components/fx/DrawIcons";
import { cta, security } from "@/lib/content";

/** Split off the last word so the arrow wraps together with it (as in Problem.tsx). */
const head = (text: string) => text.slice(0, Math.max(0, text.lastIndexOf(" ")));
const tail = (text: string) => text.slice(text.lastIndexOf(" ") + 1);

/**
 * Square tile with a light gradient hairline, recreated from the live site's certification badges
 * (iconSquare): a faint sheen over an opaque ink-2 fill (padding-box) and a white → sky border (border-box).
 */
const TILE: CSSProperties = {
  background:
    "linear-gradient(160deg, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0) 55%) padding-box, linear-gradient(var(--color-ink-2), var(--color-ink-2)) padding-box, linear-gradient(140deg, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.06) 50%, rgb(174 206 248 / 0.35)) border-box",
};

/** Points panel: a touch darker than the ink section, so the grid reads as one calm block. */
const PANEL: CSSProperties = {
  background:
    "linear-gradient(160deg, #0b0b1d 0%, var(--color-night) 100%) padding-box, linear-gradient(135deg, rgb(220 200 194 / 0.3), rgb(220 200 194 / 0.04) 50%, rgb(174 206 248 / 0.22)) border-box",
};

/**
 * Security & compliance (research-cro.md §6: risk reduction for IT, legal and procurement).
 * - Left: heading + body, the three certification badges (as on the live site), the DPA link
 *   and the demo CTA. Right: six proof points in a 2×3 grid inside one panel.
 * - Below lg the CTA comes after the points (DOM order), so the proof is read before the ask.
 * - Motion stays calm: Reveal fades, DrawIcons draws each line icon once. Reduced motion: static.
 * Server component.
 */
export default function Security() {
  return (
    <section id="security" aria-labelledby="security-title" className="section-y relative isolate overflow-hidden bg-ink">
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -right-[18rem] top-[18%] -z-10 h-[36rem] w-[50rem] opacity-25 lg:-right-[10rem]"
      />

      <div className="container-x grid gap-12 sm:gap-14 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-10">
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
          <SectionHeading id="security-title" eyebrow={security.eyebrow} title={security.title} lead={security.body} />

          <Reveal as="ul" y={14} stagger={0.08} className="mt-10 flex flex-wrap gap-3 sm:gap-4">
            {security.badges.map((badge) => (
              <li
                key={badge}
                data-reveal-item
                className="relative grid size-[5.25rem] place-items-center rounded-2xl border border-transparent text-center"
                style={TILE}
              >
                {badge === "EU" ? (
                  <Icon name="eu" className="absolute inset-0 m-auto size-[3.75rem] text-blush/90" />
                ) : null}
                <span className="relative whitespace-nowrap px-1 text-[0.6875rem] font-bold uppercase leading-none tracking-[0.06em] text-white">
                  {badge}
                </span>
              </li>
            ))}
          </Reveal>
        </div>

        <div
          className="relative isolate overflow-hidden rounded-[var(--radius-panel)] border border-transparent p-6 sm:p-9 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:p-11"
          style={PANEL}
        >
          <div
            aria-hidden
            className="glow-cobalt pointer-events-none absolute -right-40 -top-52 -z-10 size-[28rem] opacity-30"
          />
          <DrawIcons as="ul" className="grid gap-x-9 gap-y-10 sm:grid-cols-2 sm:gap-y-12">
            {security.points.map((point) => (
              <li key={point.title} data-draw-item>
                <span
                  className="grid size-12 place-items-center rounded-xl border border-transparent text-sky"
                  style={TILE}
                >
                  {/* The EU star ring is made of small dots: a touch larger so it carries the same weight. */}
                <Icon name={point.icon as IconName} className={point.icon === "eu" ? "size-7" : "size-6"} />
                </span>
                <h3 className="mt-5 text-balance text-lg font-bold leading-snug text-sand">{point.title}</h3>
                <p className="mt-2 text-pretty text-[0.9375rem] leading-relaxed text-sand/75">{point.body}</p>
              </li>
            ))}
          </DrawIcons>
        </div>

        <Reveal y={14} className="flex flex-col items-start gap-6 lg:col-span-5 lg:col-start-1 lg:row-start-2">
          {/* One flex item with the arrow inline after the last word: when the label wraps (320px),
              the arrow stays next to "agreement" instead of floating beside the two-line box. */}
          <Link href={security.dpa.href} className="link-arrow min-h-11">
            <span>
              {head(security.dpa.label)}{" "}
              <span className="whitespace-nowrap">
                {tail(security.dpa.label)}
                <Icon name="arrow" className="ml-1.5 inline-block size-4 align-[-0.15em]" strokeWidth={2} />
              </span>
            </span>
          </Link>
          <Button href={cta.primary.href}>{cta.primary.label}</Button>
        </Reveal>
      </div>
    </section>
  );
}
