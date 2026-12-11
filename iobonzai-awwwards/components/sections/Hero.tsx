import type { CSSProperties } from "react";
import { hero } from "@/lib/content";
import RegisteredTitle from "@/components/ui/RegisteredTitle";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import { BtnInner, btnClass } from "@/components/ui/Button";
import Reassurance from "@/components/ui/Reassurance";
import { RegistrationMark } from "@/components/ui/Marks";
import Figure from "@/components/ui/Figure";
import Icon, { type IconName } from "@/components/ui/Icon";
import Magnet from "@/components/fx/Magnet";
import HeroMock from "@/components/fx/HeroMock";

/** Column-start rules of the 12-column grid (the 13th is the right edge). */
const COLUMN_RULES = 12;

/**
 * Cover `#top` (SPEC §4.1). Server component; client leaves: DemoCtaLink, Magnet, HeroMock.
 *
 * - The page's only H1 (#hero-title, RegisteredTitle intro mode) is painted at full opacity at
 *   first paint and is the LCP element; its two colour plates register behind it in CSS.
 * - DOM order = phone order: eyebrow, H1, lead, CTA block (primary, reassurance, trust list,
 *   secondary), Fig. 01. At ≥1024 the CTA block is a sub-grid with the areas
 *   "primary secondary" / "reassure reassure" / "trust trust", so the tab order stays
 *   primary → secondary (the trust list is not focusable), and Fig. 01 sits in cols 7–12 of row 3.
 * - 13 aria-hidden 1px grid rules behind everything (5 on phones, 9 on tablets) plus registration
 *   marks on the top-left and top-right grid crossings (≥1024).
 * - Signature intro: CSS only (app/styles/s-hero-problem.css), transform only on the text (never
 *   opacity), once per session (html[data-intro=seen] skips it), none under reduced motion.
 * - Fig. 01 tilts in on a view() timeline (fxl), HeroMock plays its ≤ 4 s timeline once on enter.
 * - Short laptop screens (≥1024 wide, ≤850 tall): a height-capped H1 and tighter gaps
 *   (s-hero-problem.css), so the primary CTA and the reassurance are in the first view at
 *   1366 × 768 and 1280 × 800 (documented deviation from the §2.3 fit table).
 */
export default function Hero() {
  return (
    <section
      id="top"
      data-surface="paper"
      aria-labelledby="hero-title"
      className="relative isolate pb-(--space-block) pt-[calc(var(--header-h)+20px)] lg:pt-[calc(var(--header-h)+40px)]"
    >
      {/* The visible grid: 1px column rules (drawn in by the intro) + top crossing marks. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-x-[max(var(--margin),calc((100%-1600px)/2))] -z-1"
      >
        {Array.from({ length: COLUMN_RULES }, (_, i) => (
          <span
            key={i}
            style={{ "--i": i } as CSSProperties}
            className={`hero-rule absolute inset-y-0 left-[calc(var(--i)*(100%+var(--gutter))/var(--cols))] w-px bg-(--rule) ${
              i >= 8 ? "max-lg:hidden" : i >= 4 ? "max-md:hidden" : ""
            }`}
          />
        ))}
        <span
          style={{ "--i": "var(--cols)" } as CSSProperties}
          className="hero-rule absolute inset-y-0 right-0 w-px bg-(--rule)"
        />
        <span className="hero-hrule absolute inset-x-0 top-[calc(var(--header-h)+20px)] hidden h-px bg-(--rule) lg:block" />
        <RegistrationMark className="absolute -left-3 top-[calc(var(--header-h)+8px)] hidden size-6 lg:block" />
        <RegistrationMark className="absolute -right-3 top-[calc(var(--header-h)+8px)] hidden size-6 lg:block" />
      </div>

      <div className="page-grid lg:items-start">
        <p className="hero-rise label col-span-full flex items-center gap-2 lg:col-span-6">
          <RegistrationMark className="size-3" />
          {hero.eyebrow}
        </p>

        <RegisteredTitle
          as="h1"
          id="hero-title"
          mode="intro"
          lines={hero.titleLines}
          accent={{ line: 1, text: "unified," }}
          mobileBreak={{ line: 2, before: "to" }}
          indentLine={1}
          className="fs-mega col-span-full mt-4"
        />

        <div className="hero-rise hero-lead-block col-span-full mt-5 lg:col-span-5 lg:row-start-3 lg:mt-10">
          <p className="fs-lead text-(--fg-2)">{hero.lead}</p>

          <div className="hero-cta-grid mt-6 grid grid-cols-1 lg:mt-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:[grid-template-areas:'primary_secondary'_'reassure_reassure'_'trust_trust']">
            {/* Magnet only ≥1024 (it is fine-pointer + motion only anyway): below that the inline
                transform it writes is overridden, so the full-width button never drifts. */}
            <Magnet className="w-full max-lg:[&>div]:transform-none! sm:w-auto lg:[grid-area:primary]">
              <DemoCtaLink href={hero.primary.href} morph className={btnClass("primary", "lg", "w-full sm:w-auto")}>
                <BtnInner icon="arrow">{hero.primary.label}</BtnInner>
              </DemoCtaLink>
            </Magnet>

            <Reassurance text={hero.reassurance} className="hero-reassure mt-3 lg:mt-5 lg:[grid-area:reassure]" />

            <ul className="mt-5 grid grid-cols-2 gap-x-4 lg:mt-6 lg:[grid-area:trust]">
              {hero.trust.map((t) => (
                <li
                  key={t.label}
                  className="relative flex min-h-10 items-center gap-2 py-2 pr-1 text-[0.8125rem] font-semibold leading-tight"
                >
                  <span aria-hidden="true" className="hero-trust-rule absolute inset-x-0 top-0 h-px bg-(--rule)" />
                  <Icon name={t.icon as IconName} className="size-4 shrink-0 text-(--link)" />
                  {t.label}
                </li>
              ))}
            </ul>

            {/* Same-page anchor: a plain <a>, not next/link, so "/" doesn't prefetch itself and the
                native fragment navigation moves focus to #platform (Lenis anchors smooth-scroll it;
                html scroll-padding-top covers reduced motion). */}
            <a
              href={hero.secondary.href}
              className={btnClass("text", "lg", "hero-secondary mt-4 justify-self-start lg:mt-0 lg:ml-7 lg:[grid-area:secondary]")}
            >
              <BtnInner>{hero.secondary.label}</BtnInner>
              <Icon name="arrow-down" className="hero-down size-[1.1em] shrink-0 text-(--link)" strokeWidth={1.8} />
            </a>
          </div>
        </div>

        <Figure
          n="01"
          decorative
          className="col-span-full mt-10 lg:col-span-6 lg:col-start-7 lg:row-start-3"
          plateClassName="hero-fig-plate"
        >
          <HeroMock />
        </Figure>
      </div>
    </section>
  );
}
