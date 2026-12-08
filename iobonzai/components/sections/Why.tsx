import type { CSSProperties } from "react";
import Image from "next/image";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/fx/Reveal";
import SpotlightCard from "@/components/fx/SpotlightCard";
import { why } from "@/lib/content";
import { images, type ImageKey } from "@/lib/images";

/** Night → ink over the top of the section; it ends on ink, so Security continues without a seam. */
const BG: CSSProperties = {
  background:
    "linear-gradient(180deg, var(--color-night) 0%, var(--color-ink) min(34rem, 45%), var(--color-ink) 100%)",
};

/**
 * Bento rhythm on lg (5 columns): wide · narrow / narrow · wide. Wide cards put the illustration
 * beside the text; everywhere else it sits at the bottom of the card.
 */
const LAYOUT = [
  { span: "lg:col-span-3", wide: true },
  { span: "lg:col-span-2", wide: false },
  { span: "lg:col-span-2", wide: false },
  { span: "lg:col-span-3", wide: true },
] as const;

/**
 * Why iO Bonzai: one card per stakeholder (IT & legal, every team, marketing, leadership),
 * because B2B AI purchases are made by a buying group (research-cro.md §6).
 * - Bento grid: 1 column on phones, 2×2 from md, 3/2 · 2/3 spans on lg.
 * - SpotlightCard: pointer-following glow on fine pointers only; plain card on touch/reduced motion.
 * - Reveal staggers the cards in (ScrollTrigger.batch, once).
 * - Illustrations are decorative (the text carries the meaning): alt="", aria-hidden, lazy,
 *   masked so they fade into the card. The sources are portrait with labels and logos up to
 *   their edges, so they are contained (never cropped), with a soft edge mask. Stacked and narrow
 *   cards use a square box (max 22rem tall): a 4:3 box shrank the portrait art to ~55% of the
 *   card width and its system labels to ~4.5px. Wide lg cards put the art beside the text.
 * Server component.
 */
export default function Why() {
  return (
    <section
      id="why-bonzai"
      aria-labelledby="why-bonzai-title"
      className="section-y relative isolate overflow-hidden"
      style={BG}
    >
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -right-[22rem] top-[4rem] -z-10 h-[34rem] w-[52rem] opacity-25 sm:-right-[14rem]"
      />

      <div className="container-x">
        <SectionHeading id="why-bonzai-title" eyebrow={why.eyebrow} title={why.title} lead={why.lead} />

        <Reveal className="mt-12 grid gap-4 sm:mt-16 sm:gap-5 md:grid-cols-2 lg:grid-cols-5" stagger={0.1}>
          {why.reasons.map((reason, i) => {
            const { span, wide } = LAYOUT[i % LAYOUT.length];
            const key = reason.image as ImageKey;
            return (
              <SpotlightCard
                key={reason.title}
                as="article"
                data-reveal-item
                className={`group flex flex-col ${span} ${wide ? "lg:flex-row" : ""}`}
              >
                <div className={`flex flex-col p-6 sm:p-8 ${wide ? "lg:w-[56%] lg:shrink-0 lg:py-10 lg:pl-10 lg:pr-4" : "lg:p-10"}`}>
                  <p className="chip self-start text-[0.8125rem] font-bold tracking-[0.01em] text-sand/90">
                    <span aria-hidden className="size-1.5 rounded-full bg-cyan" />
                    {reason.audience}
                  </p>
                  <h3 className="text-h3 mt-6 text-balance text-white">{reason.title}</h3>
                  <p className="mt-3 text-pretty text-[0.9375rem] leading-relaxed text-sand/75 sm:text-base">
                    {reason.body}
                  </p>
                </div>

                <div
                  aria-hidden
                  className={`relative mt-auto aspect-square max-h-[22rem] w-full ${
                    wide ? "lg:mt-0 lg:aspect-auto lg:max-h-none lg:min-h-[22rem] lg:w-auto lg:flex-1" : ""
                  }`}
                >
                  {/* Brand glow behind the illustration (static radial gradient, no blur filter). */}
                  <div
                    className={`glow-cobalt absolute left-1/2 top-[64%] aspect-square w-[110%] -translate-x-1/2 -translate-y-1/2 opacity-40 ${
                      wide ? "lg:top-1/2 lg:w-[170%]" : ""
                    }`}
                  />
                  {/* Soft edges only (10–15%): a wider fade hid the outer system labels and model logos. */}
                  <div
                    className={`absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)] ${
                      wide ? "lg:[mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]" : ""
                    }`}
                  >
                    <Image
                      src={images[key]}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw"
                      quality={75}
                      placeholder="blur"
                      className="transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] motion-safe:group-hover:scale-[1.04]"
                      // Inline (not a class), so next/image sizes the blur placeholder the same way.
                      style={{ objectFit: "contain" }}
                    />
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
