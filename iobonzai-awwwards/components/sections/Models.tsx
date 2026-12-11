import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import MaskLogo from "@/components/ui/MaskLogo";
import { brand } from "@/components/ui/BrandText";
import { models } from "@/lib/content";

/**
 * Split the body before its last sentence, so that sentence can carry the marker. The string is
 * unchanged (head + tail === models.body); no copy is hard-coded here.
 */
function splitLastSentence(text: string) {
  const cut = text.lastIndexOf(". ", text.length - 2);
  if (cut < 0) return { head: "", tail: text };
  return { head: text.slice(0, cut + 2), tail: text.slice(cut + 2) };
}

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * 06 Models (SPEC §4.9), paper surface. Server component, 0 JS of its own (the only client leaf is
 * SplitHeading inside the opener).
 *
 * - ChapterOpener 06 (ink gradient): H2 in cols 1–7, the body in cols 8–12 on the same grid row,
 *   aligned to the H2's last baseline (align-self: last baseline, ≥1024).
 * - The body's last sentence ("Customer data is never used to train models.") sits in a static
 *   <strong class="marker">: sky behind night (12.89:1), box-decoration-break: clone so every line
 *   fragment gets the marker. Not animated, no link, no badge.
 * - Logo row: five equal 4:3 cells with 1px rules (5 columns from 768; 2 columns below, the last
 *   cell spanning both at 8:3, so all cells share one height). Each logo is a MaskLogo in night at
 *   40 % of a cell's width (container query units); no captions, role="img" names them.
 * - Motion (InViewRoot, CSS only): the rules draw (rule / rule-y), the logos rise through masks
 *   with a 60 ms stagger. Reduced motion, the site toggle or no JS: everything static and visible.
 */
export default function Models() {
  const { head, tail } = splitLastSentence(models.body);
  const last = models.logos.length - 1;

  return (
    <section
      id="models"
      data-surface="paper"
      data-chapter="06"
      aria-labelledby="models-title"
      className="section-pad relative"
    >
      <ChapterOpener
        n="06"
        label={models.eyebrow}
        titleId="models-title"
        title={models.title}
        gradient="ink"
        layout="stack"
        titleClassName="col-span-full lg:col-span-7 lg:[align-self:last_baseline]"
        leadClassName="col-span-full lg:col-start-8 lg:col-span-5 lg:row-start-3 lg:[align-self:last_baseline]"
      >
        <p className="fs-lead text-(--fg-2)">
          {brand(head)}
          <strong className="marker box-decoration-clone bg-sky px-[0.15em] font-semibold text-night">{brand(tail)}</strong>
        </p>
      </ChapterOpener>

      <div className="page-grid mt-(--space-block)">
        <div className="relative col-span-full">
          <ul role="list" className="grid grid-cols-2 md:grid-cols-5">
            {models.logos.map((logo, n) => (
              <li
                key={logo.name}
                // --logo-w: 40 % of one cell. The spanning cell (phones) is two cells wide: 20 % of itself.
                className={`relative grid place-items-center @container ${
                  n === last
                    ? "col-span-2 aspect-[8/3] [--logo-w:20cqi] md:col-span-1 md:aspect-[4/3] md:[--logo-w:40cqi]"
                    : "aspect-[4/3] [--logo-w:40cqi]"
                }`}
              >
                <span
                  aria-hidden="true"
                  data-inview="rule"
                  style={i(n)}
                  className="absolute inset-x-0 top-0 h-px bg-(--rule)"
                />
                <span
                  aria-hidden="true"
                  data-inview="rule-y"
                  style={i(n)}
                  className="absolute inset-y-0 left-0 w-px bg-(--rule)"
                />
                <div data-inview="mask" style={i(n)}>
                  <span data-mask>
                    <MaskLogo
                      name={logo.name}
                      file={logo.file}
                      w={logo.w}
                      h={logo.h}
                      className="block text-night"
                      height={`calc(var(--logo-w) * ${logo.h} / ${logo.w})`}
                    />
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <span
            aria-hidden="true"
            data-inview="rule"
            style={i(last + 1)}
            className="absolute inset-x-0 bottom-0 h-px bg-(--rule)"
          />
          <span
            aria-hidden="true"
            data-inview="rule-y"
            style={i(last + 1)}
            className="absolute inset-y-0 right-0 w-px bg-(--rule)"
          />
        </div>
      </div>
    </section>
  );
}
