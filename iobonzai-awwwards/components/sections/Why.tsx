import type { CSSProperties } from "react";
import { getImageProps } from "next/image";
import ChapterOpener from "@/components/ui/ChapterOpener";
import Figure from "@/components/ui/Figure";
import { brand } from "@/components/ui/BrandText";
import { why } from "@/lib/content";
import { images, type ImageKey } from "@/lib/images";

/**
 * 07 Why iO Bonzai (SPEC §4.10), tint surface: the thumb index. Server component, 0 JS of its own
 * (the only client leaf is SplitHeading inside the opener).
 *
 * - ChapterOpener 07 (ink gradient): H2 in cols 1–7, why.lead (slate) in cols 8–12 on the same grid
 *   row, aligned to the H2's last baseline (≥1024).
 * - An <ol> of four sand sheets (1px night/14 % border: sand on blush is only 1.31:1; radius 0),
 *   each an <article aria-labelledby> with the audience as a mono thumb tab, the h3 title, the body
 *   (slate) and the reason image on a night Figure (decorative: alt="" + aria-hidden, lazy; the
 *   text carries the meaning). Nothing focusable inside the sheets.
 * - Sticky stack (s-proof.css), only under MQ.sheets ((min-width: 1024px) and (min-height: 48rem))
 *   and fxl (motion allowed, not FX_LITE): each sheet sticks 44 px lower than the one before, so
 *   the covered sheets leave their 44 px tab strip visible, and the tab sits in cols 3n+1–3n+3, like
 *   a book's thumb index. A covered sheet scales to 0.985 on a CSS view() timeline. The sheets fit
 *   the viewport by construction (height formula), so nothing is clipped.
 * - Otherwise (phones, short screens, reduced motion, the site toggle, lite): a plain stack, the
 *   tab label inline above the title and a 4:3 image plate. CSS only, no JS either way.
 */
/**
 * <img> attributes from next/image's getImageProps, computed here on the server (like UseCases):
 * srcset through the image optimizer, sizes, quality 75, the intrinsic width/height, lazy + async.
 * A plain <img> keeps the next/image client component (~5.6 KB gz) out of the page's JS. The 4:3
 * plate reserves the space (no CLS); the image fills it with object-fit: contain. No blur
 * placeholder: these WebPs have transparent areas, and without next/image's client onLoad the blur
 * would stay visible behind them; the night plate is the placeholder.
 */
const reasonImg = (key: ImageKey) =>
  getImageProps({
    src: images[key],
    alt: "",
    sizes: "(min-width: 1024px) 30vw, 90vw",
    quality: 75,
    style: { objectFit: "contain" },
  }).props;

/**
 * No lone last word at ≥1024 ("Accelerate marketing / performance"): the last two words of a
 * three-plus-word title in an lg:whitespace-nowrap span (component only, the copy is unchanged).
 * Not below 1024: "marketing performance" is ≈ 319 px at 32 px, wider than the 230–300 px title
 * box on 320–390 phones. The space before the span belongs to the preceding text node, so it stays
 * in the accessible name (see Problem.tsx keepLastWords).
 */
function reasonTitle(text: string) {
  const words = text.split(" ");
  if (words.length < 3 || text.includes("iO")) return brand(text);
  return (
    <>
      {`${words.slice(0, -2).join(" ")} `}
      <span className="lg:whitespace-nowrap">{words.slice(-2).join(" ")}</span>
    </>
  );
}

export default function Why() {
  return (
    <section
      id="why-bonzai"
      data-surface="tint"
      data-chapter="07"
      aria-labelledby="why-bonzai-title"
      className="section-pad relative"
    >
      <ChapterOpener
        n="07"
        label={why.eyebrow}
        titleId="why-bonzai-title"
        title={why.title}
        gradient="ink"
        layout="stack"
        titleClassName="col-span-full lg:col-span-7 lg:[align-self:last_baseline]"
        leadClassName="col-span-full lg:col-start-8 lg:col-span-5 lg:row-start-3 lg:[align-self:last_baseline]"
      >
        <p className="fs-lead text-(--fg-2)">{brand(why.lead)}</p>
      </ChapterOpener>

      <div className="page-grid mt-(--space-block)">
        {/* Not a grid: a sticky grid item could only stick inside its own grid area. */}
        <ol role="list" className="why-sheets col-span-full flex flex-col gap-4 lg:gap-6">
          {why.reasons.map((reason, n) => {
            const titleId = `why-reason-${n + 1}`;
            return (
              <li key={reason.title} className="why-sheet" style={{ "--n": n } as CSSProperties}>
                <article
                  aria-labelledby={titleId}
                  data-surface="paper"
                  className="why-card border border-night/14 px-6 pb-6 lg:px-10 lg:pb-10"
                >
                  <div className="why-strip pb-5 pt-6 lg:pb-6 lg:pt-10">
                    <p className="why-tab label">{brand(reason.audience)}</p>
                  </div>

                  <div className="why-body grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-x-(--gutter) gap-y-8">
                    <div className="col-span-full lg:col-span-7">
                      <h3
                        id={titleId}
                        className="text-[clamp(2rem,1rem+2.6vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-night"
                      >
                        {reasonTitle(reason.title)}
                      </h3>
                      {/* The title box spans cols 1–7 (no lone last word); the body keeps the
                          cols 1–6 measure (6 of 7 columns: 100% · 6/7 − gutter/7), so it never
                          runs up to the figure in cols 8–12 (≥ 1 column + gutter of air). */}
                      <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-[1.6] text-slate lg:mt-6 lg:max-w-[min(46ch,calc(100%_*_6_/_7_-_var(--gutter)_/_7))]">
                        {brand(reason.body)}
                      </p>
                    </div>

                    <Figure
                      n={`7.${n + 1}`}
                      decorative
                      className="why-fig col-span-full lg:col-start-8 lg:col-span-5"
                      plateClassName="why-plate aspect-[4/3]"
                      frameClassName="why-frame"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- getImageProps output (see reasonImg) */}
                      <img {...reasonImg(reason.image as ImageKey)} alt="" className="absolute inset-0 h-full w-full" />
                    </Figure>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
