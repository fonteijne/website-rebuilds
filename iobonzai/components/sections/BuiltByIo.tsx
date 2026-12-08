import { Fragment, type CSSProperties } from "react";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import Reveal from "@/components/fx/Reveal";
import ScrollWords from "@/components/fx/ScrollWords";
import { builtByIo, footer, site } from "@/lib/content";

/** Ink (end of Security) fading into night (FAQ), so there is no seam on either side. */
const BG: CSSProperties = {
  background: "linear-gradient(180deg, var(--color-ink) 0%, #0b0b19 55%, var(--color-night) 100%)",
};

/** Icon tile with a light gradient hairline (same recipe as the Security badges). */
const TILE: CSSProperties = {
  background:
    "linear-gradient(160deg, rgb(255 255 255 / 0.08), rgb(255 255 255 / 0) 55%) padding-box, linear-gradient(var(--color-ink-2), var(--color-ink-2)) padding-box, linear-gradient(140deg, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0.06) 50%, rgb(174 206 248 / 0.35)) border-box",
};

/** Per column: the brand mark for "Built by iO", layers for "Extended for your processes". */
const COLUMN_ICON = ["logo", "layers"] as const;

/**
 * Platform + people (research-cro.md §6: who stands behind the product; reduces vendor risk).
 * - The statement is the visual peak of the section: a large, light-weight H2 whose words light
 *   up while it scrolls through the viewport (ScrollWords: one scrubbed ScrollTrigger, opacity only).
 * - Two cards joined by a "+" (platform + people); side by side from md, stacked on phones.
 * - Background runs ink → night so Security above and the FAQ below meet without a hard edge.
 * - Motion: eyebrow + cards fade up once (Reveal); footnote and the iO link stay static so the
 *   link is always focusable. Reduced motion: everything static and fully readable.
 * Server component.
 */
export default function BuiltByIo() {
  return (
    <section
      id="built-by-io"
      aria-labelledby="built-by-io-title"
      className="section-y relative isolate overflow-hidden"
      style={BG}
    >
      {/* Atmosphere: oversized brand mark as a watermark + a faint cobalt glow (both decorative). */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[10rem] top-[5%] -z-10 w-[24rem] text-white/[0.03] [mask-image:linear-gradient(to_bottom,#000_25%,transparent_90%)] sm:-right-[8rem] sm:w-[34rem] lg:-right-[9rem] lg:top-[3%] lg:w-[42rem]"
      >
        <Logo variant="mark" className="h-auto w-full" />
      </div>
      <div
        aria-hidden
        className="glow-cobalt pointer-events-none absolute -left-[24rem] top-[22%] -z-10 h-[36rem] w-[56rem] opacity-25"
      />

      <div className="container-x">
        <Reveal y={12}>
          <p className="eyebrow">{builtByIo.eyebrow}</p>
        </Reveal>

        <ScrollWords
          id="built-by-io-title"
          className="mt-7 max-w-5xl text-balance text-[clamp(2.2rem,1.2rem+3.6vw,4.6rem)] font-light leading-[1.06] tracking-[-0.035em] text-white sm:mt-8"
        >
          {builtByIo.statement}
        </ScrollWords>

        <Reveal
          y={28}
          stagger={0.1}
          className="mt-14 grid gap-y-3 sm:mt-20 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-x-5 md:gap-y-0 lg:mt-24"
        >
          {builtByIo.columns.map((column, i) => (
            <Fragment key={column.title}>
              {i > 0 ? <PlusJoin /> : null}
              <ColumnCard index={i} title={column.title} body={column.body} />
            </Fragment>
          ))}
        </Reveal>

        <div className="mt-10 flex flex-col items-start gap-5 border-t border-sand/10 pt-8 sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <p className="flex max-w-2xl items-start gap-3 text-pretty text-[0.9375rem] leading-relaxed text-sand/75 sm:text-base">
            <Icon name="check" className="mt-[0.2em] size-5 shrink-0 text-sky" />
            <span>{builtByIo.footnote}</span>
          </p>
          <a href={site.parent.url} rel="noopener" className="link-arrow min-h-11 shrink-0">
            <span>{footer.partOf}</span>
            <Icon name="arrow" className="size-4 shrink-0" strokeWidth={2} />
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * The "+" between the cards (platform + people). Zero-width track on md+ / zero-height row on
 * phones (negative margins), so it overlaps both cards slightly without adding layout space.
 */
function PlusJoin() {
  return (
    <div
      aria-hidden
      data-reveal-item
      className="relative z-10 mx-auto -my-6 grid size-12 place-items-center rounded-full border border-transparent text-sky md:-mx-6 md:my-0 md:self-center"
      style={TILE}
    >
      <Icon name="plus" className="size-5" strokeWidth={2} />
    </div>
  );
}

function ColumnCard({ index, title, body }: { index: number; title: string; body: string }) {
  const icon = COLUMN_ICON[index % COLUMN_ICON.length];
  return (
    <article data-reveal-item className="card flex flex-col p-7 sm:p-9 lg:p-11">
      <span
        aria-hidden
        className="grid size-12 place-items-center rounded-xl border border-transparent text-sky sm:size-14"
        style={TILE}
      >
        {icon === "logo" ? (
          <Logo variant="mark" className="h-auto w-7 sm:w-8" />
        ) : (
          <Icon name={icon} className="size-6 sm:size-7" />
        )}
      </span>
      <h3 className="text-h3 mt-7 text-balance text-white sm:mt-8">{title}</h3>
      <p className="mt-3 max-w-prose text-pretty leading-relaxed text-sand/75 sm:mt-4">{body}</p>
    </article>
  );
}
