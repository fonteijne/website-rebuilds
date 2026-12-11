import type { CSSProperties } from "react";
import ChapterOpener from "@/components/ui/ChapterOpener";
import ScrollWords from "@/components/fx/ScrollWords";
import AssemblingMark from "@/components/ui/AssemblingMark";
import Figure from "@/components/ui/Figure";
import Icon from "@/components/ui/Icon";
import { brand } from "@/components/ui/BrandText";
import { a11y, builtByIo, footer, site } from "@/lib/content";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/**
 * 09 Platform + people (SPEC §4.12), deep surface: the coda. Server component; client leaves are
 * ScrollWords (the H2) and nothing else (the mark gathers in CSS, InViewRoot sets data-in).
 *
 * - ChapterOpener 09 with split={false}: the H2 is builtByIo.statement in ScrollWords (unread 0.5,
 *   --fs-statement ≥ 36 px, so the unread words are large text: ~3.8:1 on deep), sand, cols 1–8.
 * - The beauty plate sits beside it (cols 9–12 ≥1024; 60vw centred below): AssemblingMark in enter
 *   mode with plates (sand dots, cyan/blush plates from the deep surface's --plate-a/--plate-b)
 *   in a Figure with sand crop marks at 40 % and FIG. 09. The six clusters fly in from outside the
 *   mark on entry (--gather 1 → 0, transform only); the section clips them horizontally.
 * - columns[2] in cols 1–3 and 4–6 (≥1024; 1–4 / 5–8 at 768): a rule, the title as a cyan mono
 *   label (single line, ≤ 27 chars) and the body in steel. Then the footnote (Manrope 0.875rem,
 *   steel) and the "Part of iO" link (sky, underlined, arrow at −45°, new tab + sr-only note).
 * - Reduced motion / site toggle: the mark is assembled, the words at full opacity, rules static.
 */
export default function BuiltByIo() {
  return (
    <section
      id="built-by-io"
      data-surface="deep"
      data-chapter="09"
      aria-labelledby="built-by-io-title"
      className="section-pad relative overflow-x-clip"
    >
      <ChapterOpener
        n="09"
        label={builtByIo.eyebrow}
        titleId="built-by-io-title"
        split={false}
        layout="stack"
        titleClassName="col-span-full lg:col-span-8 lg:self-center"
        leadClassName="col-span-full lg:col-start-9 lg:col-span-4 lg:row-start-3 lg:mt-16 lg:self-center"
        title={
          <ScrollWords as="h2" id="built-by-io-title" className="fs-statement text-sand" unread={0.5}>
            {builtByIo.statement}
          </ScrollWords>
        }
      >
        <Figure
          n="09"
          tone="none"
          cropClassName="text-sand/40"
          className="mx-auto mt-6 w-[60vw] max-w-[22rem] lg:mt-0 lg:w-full lg:max-w-none"
          plateClassName="grid aspect-square place-items-center p-[20%]"
        >
          <AssemblingMark mode="enter" plates idSuffix="fig09" className="w-full text-sand" />
        </Figure>
      </ChapterOpener>

      <div className="page-grid mt-(--space-block) gap-y-12">
        {builtByIo.columns.map((column, n) => (
          <div
            key={column.title}
            className={`relative col-span-full pt-8 md:col-span-4 lg:col-span-3 ${n > 0 ? "md:col-start-5 lg:col-start-4" : ""}`}
          >
            <span
              aria-hidden="true"
              data-inview="rule"
              style={i(n)}
              className="absolute inset-x-0 top-0 h-px bg-(--rule)"
            />
            <h3 className="label text-cyan">{brand(column.title)}</h3>
            <p className="mt-4 max-w-[36ch] text-(--fg-2)">{brand(column.body)}</p>
          </div>
        ))}

        <div className="col-span-full flex flex-col items-start gap-3 md:col-span-8 lg:col-span-6 lg:col-start-1 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p className="text-[0.875rem] leading-normal text-(--fg-2)">{builtByIo.footnote}</p>
          <a
            href={site.parent.url}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-(--link) underline decoration-1 underline-offset-[0.3em] hover:decoration-2"
          >
            <span>{brand(footer.partOf)}</span>
            <Icon name="arrow" className="size-4 shrink-0 -rotate-45" strokeWidth={2} />
            <span className="sr-only">{` ${a11y.newTab}`}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
