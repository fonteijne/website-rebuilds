import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import DemoCtaLink from "@/components/ui/DemoCtaLink";
import { btnClass, BtnInner } from "@/components/ui/Button";
import { brand } from "@/components/ui/BrandText";
import { cta, howItWorks } from "@/lib/content";

/**
 * 03 How it works (SPEC §4.5), plate surface. Server component, 0 JS of its own (the only client
 * leaves are SplitHeading in the opener and the DemoCtaLink).
 *
 * - ChapterOpener 03 (stack layout: H2 in cols 1–8).
 * - <ol> of three steps (cols 1–4 / 5–8 / 9–12 ≥1024, stacked below). Each step:
 *   - the numeral (aria-hidden: the list already numbers the steps; --fs-numeral 200 sand ≥1024,
 *     4.5rem below), data-inview="mask" with an 80 ms stagger;
 *   - a 2px track (steel 30 %) whose sky fill is driven by the step's own CSS view() timeline
 *     (s-platform-how.css; fxl + @supports): horizontal scaleX ≥1024, a vertical scaleY line on
 *     the left edge below 1024. Resting state (reduced motion, the site toggle, lite, no support)
 *     = full;
 *   - the title (h3, sand 600) and the body (steel).
 * - CTA row after a rule: DemoCtaLink morph + .btn-primary. No Reassurance here (site-1 rule: only
 *   in the hero and the demo band).
 */
export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      data-surface="plate"
      data-chapter="03"
      aria-labelledby="how-it-works-title"
      className="section-pad relative"
    >
      <ChapterOpener
        n="03"
        label={howItWorks.eyebrow}
        titleId="how-it-works-title"
        title={howItWorks.title}
        gradient="light"
        layout="stack"
      />

      <ol role="list" className="page-grid mt-(--space-block)">
        {howItWorks.steps.map((step, i) => (
          <li
            key={step.n}
            style={{ "--step": i } as CSSProperties}
            className="group col-span-full flex gap-5 sm:gap-8 lg:col-span-4 lg:block"
          >
            {/* Below 1024: vertical track on the left edge; it runs through the step's bottom padding, so the three segments join up. */}
            <span aria-hidden="true" className="relative w-0.5 shrink-0 bg-steel/30 lg:hidden">
              <span className="step-fill-y absolute inset-0 bg-sky" />
            </span>

            <div className="min-w-0 flex-1 pb-14 group-last:pb-0 sm:pb-16 lg:pb-0">
              <div
                aria-hidden="true"
                data-inview="mask"
                style={{ "--i": i, "--stagger": "80ms" } as CSSProperties}
                className="fs-numeral text-[4.5rem] text-sand lg:text-(length:--fs-numeral)"
              >
                <span data-mask className="block">
                  {step.n}
                </span>
              </div>

              {/* ≥1024: horizontal track between the numeral and the title. */}
              <span aria-hidden="true" className="relative mt-10 hidden h-0.5 bg-steel/30 lg:block">
                <span className="step-fill-x absolute inset-0 bg-sky" />
              </span>

              <h3 className="fs-h3 mt-6 text-sand lg:mt-8">{step.title}</h3>
              <p className="mt-3 max-w-[36ch] text-steel">{brand(step.body)}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="page-grid mt-(--space-block)">
        <span aria-hidden="true" data-inview="rule" className="col-span-full block h-px bg-(--rule)" />
        <div className="col-span-full mt-10 lg:mt-12">
          <DemoCtaLink href={cta.primary.href} morph className={btnClass("primary", "lg", "w-full sm:w-auto")}>
            <BtnInner icon="arrow">{cta.primary.label}</BtnInner>
          </DemoCtaLink>
        </div>
      </div>
    </section>
  );
}
